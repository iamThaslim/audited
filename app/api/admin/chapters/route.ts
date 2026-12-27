import { Binary, ObjectId } from "mongodb";
import { z } from "zod";
import { getCurrentSessionUser } from "@/lib/auth";
import { ensureIndexes, getCollections } from "@/lib/db";
import { loadNotes } from "@/lib/notes";
import { getChapterBank, hasNotes, paperCode } from "@/lib/portal-chapters";
import { bankSchema } from "@/lib/question-bank";
import { failure, json, StudyError } from "@/lib/study/http";
import type { ChapterDoc } from "@/types/lms";

const id = z.string().regex(/^[a-fA-F0-9]{24}$/).transform(value => new ObjectId(value));
const details = z.object({
  number: z.coerce.number().int().min(1).max(999),
  title: z.string().trim().min(1).max(200),
  syllabusCode: z.string().trim().min(1).max(100),
  description: z.string().trim().max(1000),
});
const patchChapterSchema = z.object({ id, isUnlocked: z.boolean() });

async function isAdmin() {
  return (await getCurrentSessionUser())?.role === "ADMIN";
}

export async function GET(request: Request) {
  if (!(await isAdmin())) return json({ error: "Forbidden" }, 403);
  try {
    const { chapters } = await getCollections();
    const selected = new URL(request.url).searchParams.get("id");
    if (selected) {
      const chapter = await chapters.findOne(
        { _id: id.parse(selected), paperCode }, { projection: { notesPdf: 0 } }
      );
      if (!chapter) return json({ error: "Chapter not found." }, 404);
      return json({ bank: await getChapterBank(chapter), revision: chapter.revision ?? 0 });
    }

    const list = await chapters.find({ paperCode }, {
      projection: { notesPdf: 0, bank: 0 },
    }).sort({ number: 1 }).toArray();
    return json({
      chapters: list.map(chapter => ({
        ...chapter, _id: chapter._id.toString(), hasNotes: hasNotes(chapter),
        revision: chapter.revision ?? 0,
      })),
    });
  } catch (error) {
    return failure(error);
  }
}

async function validateNotes(file: File) {
  if (file.size > 10 * 1024 * 1024) throw new StudyError("Choose a PDF up to 10 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") {
    throw new StudyError("Choose a valid PDF file.");
  }
  try {
    const document = await loadNotes(bytes);
    try {
      if (!document.getPageCount()) throw new Error();
      return new Binary(bytes);
    } finally {
      document.destroy();
    }
  } catch {
    throw new StudyError("This PDF cannot be opened. Choose an unencrypted PDF.");
  }
}

export async function POST(request: Request) {
  if (!(await isAdmin())) return json({ error: "Forbidden" }, 403);
  try {
    const form = await request.formData();
    const { number, ...metadata } = details.parse(Object.fromEntries(form));
    const updates: Partial<ChapterDoc> = {};
    const pdf = form.get("notes");
    if (pdf instanceof File && pdf.size) {
      updates.notesPdf = await validateNotes(pdf);
      updates.notesName = pdf.name;
    }
    const rawBank = form.get("bank");
    if (typeof rawBank === "string") {
      if (new Blob([rawBank]).size > 2 * 1024 * 1024) throw new StudyError("The question bank exceeds 2 MB.");
      updates.bank = bankSchema.parse(JSON.parse(rawBank));
      updates.hasSectionA = updates.bank.secA.length > 0;
      updates.hasSectionB = updates.bank.B.length > 0;
    }
    const { chapters } = await getCollections();
    const selected = form.get("id");
    if (!selected) {
      await ensureIndexes();
      const inserted = await chapters.insertOne({
        paperCode, number, slug: "ch" + number, partTitle: "Chapters to follow",
        accentColor: "blue", isUnlocked: false, revision: 1,
        hasSectionA: false, hasSectionB: false, ...metadata, ...updates,
      });
      return json({ id: inserted.insertedId.toString() }, 201);
    }

    const revision = z.coerce.number().int().nonnegative().parse(form.get("revision"));
    const filter = {
      _id: id.parse(selected), paperCode, number,
      revision: revision === 0 ? { $exists: false } : revision,
    };
    const result = await chapters.updateOne(filter, { $set: { ...metadata, ...updates }, $inc: { revision: 1 } });
    if (!result.matchedCount) {
      return json({ error: "This chapter changed. Reopen it to load the latest version." }, 409);
    }
    return json({ id: selected });
  } catch (error) {
    if (error instanceof SyntaxError) return json({ error: "Invalid question bank JSON." }, 400);
    if (error instanceof z.ZodError) {
      const issue = error.issues[0];
      return json({ error: [issue.path.join("."), issue.message].filter(Boolean).join(" — ") }, 400);
    }
    if (error instanceof Error && "code" in error && error.code === 11000) {
      return json({ error: "That chapter number already exists." }, 409);
    }
    return failure(error);
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdmin())) return json({ error: "Forbidden" }, 403);
  try {
    const { id, isUnlocked } = patchChapterSchema.parse(await request.json());
    const { chapters } = await getCollections();
    const result = await chapters.updateOne({ _id: id, paperCode }, { $set: { isUnlocked } });
    if (!result.matchedCount) return json({ error: "Chapter not found." }, 404);
    return json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}
