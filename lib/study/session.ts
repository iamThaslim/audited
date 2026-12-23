import { createHash, randomBytes } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";
import type { Account } from "./model";
import type { StudyDb } from "./db";

export const sessionCookie = "audited_session";
const lifetime = 7 * 24 * 60 * 60;

export function digest(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function profile(account: Account) {
  return { id: account._id, email: account.email, name: account.name, role: account.role, enrolled: account.enrolled };
}

export async function sessionAccount(request: NextRequest, store: StudyDb) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (!token) return null;
  const session = await store.sessions.findOne({ _id: digest(token), expiresAt: { $gt: new Date() } });
  if (!session) return null;
  return store.accounts.findOne({ _id: session.accountId, version: session.version });
}

export async function startSession(request: NextRequest, store: StudyDb, account: Account, response: NextResponse) {
  const old = request.cookies.get(sessionCookie)?.value;
  if (old) await store.sessions.deleteOne({ _id: digest(old) });
  const token = randomBytes(32).toString("hex");
  await store.sessions.insertOne({
    _id: digest(token), accountId: account._id, expiresAt: new Date(Date.now() + lifetime * 1000), version: account.version,
  });
  response.cookies.set(sessionCookie, token, {
    httpOnly: true, sameSite: "lax", secure: request.nextUrl.protocol === "https:" || Boolean(process.env.VERCEL),
    maxAge: lifetime, path: "/",
  });
}

export async function endSession(request: NextRequest, store: StudyDb, response: NextResponse) {
  const token = request.cookies.get(sessionCookie)?.value;
  if (token) await store.sessions.deleteOne({ _id: digest(token) });
  response.cookies.delete(sessionCookie);
}
