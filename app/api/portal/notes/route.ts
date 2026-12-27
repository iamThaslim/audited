import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCollections } from "@/lib/db";
import { readNotes } from "@/lib/notes";
import { noteImageResponse } from "@/lib/notes-response";
import { chaptersWithNotes } from "@/lib/portal-notes";
import { failure, json } from "@/lib/study/http";

async function serveNotes(slug: string, page: string | null) {
  const source = path.join(process.cwd(), "data", "portal-notes");
  if (process.env.NODE_ENV === "development") {
    return readNotes(await readFile(path.join(source, slug + ".pdf")), page);
  }

  const directory = path.join(source, "generated", slug);
  const listing = JSON.parse(await readFile(path.join(directory, "pages.json"), "utf8"));
  if (page === null) return json(listing);

  const number = Number(page);
  if (!Number.isSafeInteger(number) || number < 1 || number > listing.pages.length) {
    return json({ error: "Page not found." }, 404);
  }
  return noteImageResponse(await readFile(path.join(directory, number + ".webp")));
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentSessionUser();
    if (!user) return json({ error: "Please sign in to read the notes." }, 401);
    if (user.role === "MENTOR") return json({ error: "Forbidden" }, 403);
    const query = request.nextUrl.searchParams;
    const slug = query.get("chapter") ?? "";
    const { chapters } = await getCollections();
    const chapter = await chapters.findOne(
      { paperCode: "AA-M27", slug, ...(user.role === "ADMIN" ? {} : { isUnlocked: true }) },
      { projection: { notesPdf: 1 } }
    );
    if (chapter?.notesPdf) {
      return readNotes(chapter.notesPdf.value(), query.get("page"));
    }
    if (!chapter || !chaptersWithNotes.has(slug)) {
      return json({ error: "Notes are unavailable for this chapter." }, 404);
    }
    return await serveNotes(slug, query.get("page"));
  } catch (error) {
    if (error instanceof Error && "code" in error) {
      console.error("Portal notes request failed:", error.code);
    }
    return failure(error);
  }
}
