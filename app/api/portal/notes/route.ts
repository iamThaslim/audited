import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCollections } from "@/lib/db";
import { readNotes } from "@/lib/notes";
import { failure, json } from "@/lib/study/http";

const chaptersWithNotes = new Set(["ch1", "ch2", "ch3", "ch4"]);

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentSessionUser();
    if (!user) return json({ error: "Please sign in to read the notes." }, 401);
    const query = request.nextUrl.searchParams;
    const slug = query.get("chapter") ?? "";
    const { chapters } = await getCollections();
    if (!chaptersWithNotes.has(slug) || !(await chapters.findOne({ paperCode: "AA-M27", slug, isUnlocked: true }))) {
      return json({ error: "Notes are unavailable for this chapter." }, 404);
    }
    const bytes = await readFile(path.join(process.cwd(), "data", "portal-notes", slug + ".pdf"));
    return await readNotes(bytes, query.get("page"));
  } catch (error) {
    if (error instanceof Error && "code" in error) {
      console.error("Portal notes request failed:", error.code);
    }
    return failure(error);
  }
}
