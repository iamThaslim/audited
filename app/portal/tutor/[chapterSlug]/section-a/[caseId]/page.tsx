import { notFound } from "next/navigation";
import { getPortalChapter, getPractice } from "@/lib/portal-chapters";
import {
  SecAExamClient,
  type ClientSecAQuestion,
} from "@/components/portal/SecAExamClient";

export default async function SectionACasePage({
  params,
}: {
  params: Promise<{ chapterSlug: string; caseId: string }>;
}) {
  const { chapterSlug, caseId } = await params;
  const chapter = await getPortalChapter(chapterSlug);
  if (!chapter) notFound();

  const { cases } = await getPractice(chapter);
  const caseDoc = cases.find(item => item.caseId === caseId);
  if (!caseDoc) {
    notFound();
  }

  // Strip answer keys & explanations before sending to client
  const sanitizedQs: ClientSecAQuestion[] = caseDoc.qs.map((q) => {
    if (q.type === "mcq") return { type: "mcq", q: q.q, opts: q.opts };
    if (q.type === "multi") return { type: "multi", q: q.q, opts: q.opts };
    if (q.type === "tbl")
      return { type: "tbl", q: q.q, cols: q.cols, rows: q.rows };
    return { type: "sel", q: q.q, fields: q.fields };
  });

  return (
    <SecAExamClient
      paperCode="AA-M27"
      chapterSlug={chapterSlug}
      chapterNumber={chapter.number}
      caseId={caseDoc.caseId}
      name={caseDoc.name}
      firm={caseDoc.firm}
      session={caseDoc.session}
      durationSec={caseDoc.durationSec}
      sc={caseDoc.sc}
      qs={sanitizedQs}
    />
  );
}
