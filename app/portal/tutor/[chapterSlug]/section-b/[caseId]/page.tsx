import { notFound } from "next/navigation";
import { getCollections } from "@/lib/db";
import { SecBExamClient } from "@/components/portal/SecBExamClient";

export default async function SectionBQuestionPage({
  params,
}: {
  params: Promise<{ chapterSlug: string; caseId: string }>;
}) {
  const { chapterSlug, caseId } = await params;
  const { chapters, secBQuestions } = await getCollections();

  const chapter = await chapters.findOne({
    paperCode: "AA-M27",
    slug: chapterSlug,
  });
  if (!chapter || !chapter.isUnlocked) {
    notFound();
  }

  const qDoc = await secBQuestions.findOne({
    paperCode: "AA-M27",
    chapterSlug,
    caseId,
  });
  if (!qDoc) {
    notFound();
  }

  return (
    <SecBExamClient
      paperCode="AA-M27"
      chapterSlug={chapterSlug}
      chapterNumber={chapter.number}
      caseId={qDoc.caseId}
      title={qDoc.title}
      firm={qDoc.firm || ""}
      topic={qDoc.topic || ""}
      totalMarks={qDoc.totalMarks}
      scenarioHtml={qDoc.scenario}
      parts={qDoc.parts.map((p) => ({
        req: p.req,
        note: p.note,
        marks: p.marks,
        tpl: p.tpl,
      }))}
    />
  );
}
