import { randomUUID } from "node:crypto";
import { get, put } from "@vercel/blob";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { readNotes } from "@/lib/notes";
import { studyDb, type StudyDb } from "@/lib/study/db";
import { failure, json, StudyError } from "@/lib/study/http";
import { verifyPassword } from "@/lib/study/password.mjs";
import { digest, endSession, profile, sessionAccount, startSession } from "@/lib/study/session";
import { studentRead, studentWrite } from "@/lib/study/student";
import { tutorRead, tutorWrite } from "@/lib/study/tutor";
import { email, id } from "@/lib/study/validation";

type Context = { params: Promise<{ area: string }> };

async function login(request: NextRequest, store: StudyDb, input: Record<string, unknown>) {
  const parsed = z.object({ email, password: z.string().min(1).max(128), role: z.enum(["tutor", "student"]) }).parse(input);
  const interval = 15 * 60_000;
  const window = Math.floor(Date.now() / interval);
  const expiresAt = new Date((window + 2) * interval);
  const ip = process.env.VERCEL && request.headers.get("x-vercel-forwarded-for");
  const limits = [{ value: parsed.email, max: 10 }, ...(ip ? [{ value: ip, max: 60 }] : [])];
  for (const { value, max } of limits) {
    const rate = await store.limits.findOneAndUpdate({ _id: digest(value) + ":" + window }, {
      $inc: { count: 1 }, $setOnInsert: { expiresAt },
    }, { upsert: true, returnDocument: "after" });
    if (rate && rate.count > max) throw new StudyError("Too many attempts. Try again in a few minutes.", 429);
  }
  const account = await store.accounts.findOne({ email: parsed.email, role: parsed.role });
  const valid = await verifyPassword(parsed.password, account?.passwordHash);
  if (!valid || !account) throw new StudyError("Email or password is incorrect.", 401);
  const response = json({ user: profile(account) });
  await startSession(request, store, account, response);
  return response;
}

function sameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (request.headers.get("sec-fetch-site") === "cross-site" || !origin ||
    new URL(origin).host !== (request.headers.get("host") ?? request.nextUrl.host)) {
    throw new StudyError("This request must come from Audited.", 403);
  }
}

const acceptedTypes = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp", "image/svg+xml"]);
const fileLimit = 4 * 1024 * 1024;

async function upload(request: NextRequest, store: StudyDb) {
  if (Number(request.headers.get("content-length")) > fileLimit + 16384) throw new StudyError("Files must be 4 MB or smaller.", 413);
  const form = await request.formData();
  const chapterId = id.parse(form.get("chapterId"));
  const title = z.string().trim().min(1).max(160).parse(form.get("title"));
  const file = form.get("file");
  if (!(file instanceof File) || !file.size || file.size > fileLimit || !acceptedTypes.has(file.type)) {
    throw new StudyError("Choose a PDF or a PNG, JPEG, WebP, or SVG image up to 4 MB.");
  }
  if (!(await store.chapters.findOne({ _id: chapterId }))) throw new StudyError("Chapter not found.", 404);
  const idValue = randomUUID();
  const extensions: Record<string, string> = {
    "application/pdf": "pdf", "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg",
  };
  const uploaded = await put("audited/" + chapterId + "/" + idValue + "." + extensions[file.type], file, {
    access: "private", addRandomSuffix: false, contentType: file.type,
  });
  await store.resources.insertOne({
    _id: idValue, chapterId, title, kind: file.type === "application/pdf" ? "pdf" : "image",
    mime: file.type, content: uploaded.pathname, published: false,
  });
  return json({ id: idValue }, 201);
}

export async function GET(request: NextRequest, { params }: Context) {
  try {
    const { area } = await params;
    const store = studyDb();
    const user = await sessionAccount(request, store);
    if (area === "account") return json({ user: user ? profile(user) : null });
    if (!user) throw new StudyError("Please sign in to continue.", 401);
    const query = request.nextUrl.searchParams;
    if (area === "tutor" && user.role === "tutor") return await tutorRead(store, query);
    if (area === "student" && user.role === "student" && user.enrolled) return await studentRead(store, user, query);
    if (area === "asset" && (user.role === "tutor" || user.enrolled)) {
      const resource = await store.resources.findOne({
        _id: id.parse(query.get("id")), kind: { $in: ["pdf", "image"] },
        ...(user.role === "student" && { published: true }),
      });
      if (!resource || (user.role === "student" && !(await store.chapters.findOne({ _id: resource.chapterId, published: true })))) {
        throw new StudyError("File not found.", 404);
      }
      const asset = await get(resource.content, { access: "private" });
      if (!asset || asset.statusCode !== 200) throw new StudyError("File not found.", 404);
      if (resource.kind === "pdf" && user.role === "student") {
        const bytes = await new Response(asset.stream).arrayBuffer();
        return await readNotes(new Uint8Array(bytes), query.get("page"));
      }
      return new Response(asset.stream, { headers: {
        "Content-Type": resource.mime ?? "application/octet-stream",
        "Content-Disposition": resource.kind === "pdf" ? "attachment" : "inline",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      } });
    }
    throw new StudyError("You do not have access to this area.", 403);
  } catch (error) { return failure(error); }
}

export async function POST(request: NextRequest, { params }: Context) {
  try {
    sameOrigin(request);
    const { area } = await params;
    const store = studyDb();
    if (area === "asset") {
      if ((await sessionAccount(request, store))?.role !== "tutor") throw new StudyError("Tutor access is required.", 403);
      return await upload(request, store);
    }
    if (!request.headers.get("content-type")?.startsWith("application/json")) throw new StudyError("Expected JSON.", 415);
    const raw = await request.text();
    if (raw.length > 1500000) throw new StudyError("The request is too large.", 413);
    let body: unknown;
    try { body = JSON.parse(raw); } catch { throw new StudyError("The request is invalid."); }
    const input = z.record(z.string(), z.unknown()).parse(body);
    if (area === "account" && input.action === "login") return await login(request, store, input);
    if (area === "account" && input.action === "logout") {
      const response = json({ ok: true });
      await endSession(request, store, response);
      return response;
    }
    const user = await sessionAccount(request, store);
    if (!user) throw new StudyError("Please sign in to continue.", 401);
    if (area === "tutor" && user.role === "tutor") return await tutorWrite(store, input);
    if (area === "student" && user.role === "student" && user.enrolled) return await studentWrite(store, user, input);
    throw new StudyError("You do not have access to this area.", 403);
  } catch (error) { return failure(error); }
}
