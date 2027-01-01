import { getCollections } from "@/lib/db";
import { hasNotes, paperCode } from "@/lib/portal-chapters";
import type { Planner, Resource, Progress } from "@/lib/planner";

export async function plannerStore() {
  const { db } = await getCollections();
  return {
    plans: db.collection<Planner>("study_planners"),
    progress: db.collection<Progress & { _id: string; userId: string; stepId: string }>("planner_progress"),
  };
}

export async function plannerResources() {
  const { chapters, secACases, secBQuestions } = await getCollections();
  const [list, cases, questions] = await Promise.all([
    chapters.find({ paperCode }, { projection: {
      number: 1, slug: 1, isUnlocked: 1, notesName: 1,
      "bank.secA.id": 1, "bank.secA.name": 1, "bank.B.id": 1, "bank.B.title": 1,
    } }).sort({ number: 1 }).toArray(),
    secACases.find({ paperCode }, { projection: { chapterSlug: 1, caseId: 1, name: 1 } }).sort({ order: 1 }).toArray(),
    secBQuestions.find({ paperCode }, { projection: { chapterSlug: 1, caseId: 1, title: 1 } }).sort({ order: 1 }).toArray(),
  ]);
  const resources: Resource[] = [];
  for (const chapter of list) {
    const base = "/portal/tutor/" + chapter.slug;
    const unlocked = chapter.isUnlocked;
    if (hasNotes(chapter)) {
      resources.push({ path: base + "/notes", label: "Chapter " + chapter.number + " notes", kind: "Learn", unlocked });
    }
    const sectionA = chapter.bank?.secA ?? cases.filter(item => item.chapterSlug === chapter.slug)
      .map(item => ({ id: item.caseId, name: item.name }));
    const sectionB = chapter.bank?.B ?? questions.filter(item => item.chapterSlug === chapter.slug)
      .map(item => ({ id: item.caseId, title: item.title }));
    for (const item of sectionA) {
      resources.push({ path: base + "/section-a/" + item.id, label: item.name, kind: "Section A", unlocked });
    }
    for (const item of sectionB) {
      resources.push({ path: base + "/section-b/" + item.id, label: item.title, kind: "Section B", unlocked });
    }
  }
  return resources;
}
