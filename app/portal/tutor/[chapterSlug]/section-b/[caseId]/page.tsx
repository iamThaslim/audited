import { notFound } from "next/navigation";
import { getPortalChapter, getPractice } from "@/lib/portal-chapters";
import { SecBExamClient } from "@/components/portal/SecBExamClient";

export default async function SectionBQuestionPage({
  params,
}: {
  params: Promise<{ chapterSlug: string; caseId: string }>;
}) {
  const { chapterSlug, caseId } = await params;
  const chapter = await getPortalChapter(chapterSlug);
  if (!chapter) notFound();

  const { questions } = await getPractice(chapter);
  const qDoc = questions.find(item => item.caseId === caseId);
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
