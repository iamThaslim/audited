import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCollections } from "@/lib/db";
import { readNotes } from "@/lib/notes";
import { failure, json } from "@/lib/study/http";

const files = new Map([
  ["ch1", "Primary chapter 1 Introduction to assurance.pdf"],
  ["ch2", "Primary chapter 2 External audit rules and regulations.pdf"],
  ["ch3", "Primary chapter 3 Corporate governance.pdf"],
  ["ch4", "Primary chapter 4 Professional ethics.pdf"],
]);

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentSessionUser();
    if (!user) return json({ error: "Please sign in to read the notes." }, 401);
    const query = request.nextUrl.searchParams;
    const slug = query.get("chapter") ?? "";
    const file = files.get(slug);
    const { chapters } = await getCollections();
    if (!file || !(await chapters.findOne({ paperCode: "AA-M27", slug, isUnlocked: true }))) {
      return json({ error: "Notes are unavailable for this chapter." }, 404);
    }
    const bytes = await readFile(path.join(process.cwd(), "AA march 2027", file));
    return await readNotes(bytes, query.get("page"));
  } catch (error) {
    return failure(error);
  }
}
