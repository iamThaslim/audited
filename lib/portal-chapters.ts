import { getCollections } from "@/lib/db";
import { getCurrentSessionUser } from "@/lib/auth";
import { sectionACase, sectionBQuestion, type ChapterBank } from "@/lib/question-bank";
import { chaptersWithNotes } from "@/lib/portal-notes";
import type { ChapterDoc } from "@/types/lms";

export const paperCode = "AA-M27";

export async function getPortalChapter(slug: string) {
  const user = await getCurrentSessionUser();
  if (!user || user.role === "MENTOR") return null;
  const { chapters } = await getCollections();
  const chapter = await chapters.findOne({ paperCode, slug }, { projection: { notesPdf: 0 } });
  if (!chapter || (!chapter.isUnlocked && user.role !== "ADMIN")) {
    return null;
  }
  return chapter;
}

export function hasNotes(chapter: ChapterDoc) {
  return Boolean(chapter.notesName) || chaptersWithNotes.has(chapter.slug);
}

async function getBundledPractice(chapter: ChapterDoc) {
  const { secACases, secBQuestions } = await getCollections();
  const filter = { paperCode, chapterSlug: chapter.slug };
  const [cases, questions] = await Promise.all([
    secACases.find(filter).sort({ order: 1 }).toArray(),
    secBQuestions.find(filter).sort({ order: 1 }).toArray(),
  ]);
  return { cases, questions };
}

export async function getChapterBank(chapter: ChapterDoc): Promise<ChapterBank> {
  if (chapter.bank) return chapter.bank;
  const { cases, questions } = await getBundledPractice(chapter);
  return {
    secA: cases.map(({ caseId, name, firm, session, topic, sc, qs }) =>
      ({ id: caseId, name, firm, session, topic, sc, qs })),
    B: questions.map(({ caseId, title, firm, topic, scenario, parts }) =>
      ({ id: caseId, title, firm, topic, scenario, parts })),
  };
}

export async function getPractice(chapter: ChapterDoc) {
  if (!chapter.bank) return getBundledPractice(chapter);
  const { bank } = chapter;
  return {
    cases: bank.secA.map((item, i) => sectionACase(item, chapter.slug, i + 1)),
    questions: bank.B.map((item, i) => sectionBQuestion(item, chapter.slug, i + 1)),
  };
}
