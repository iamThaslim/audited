import { notFound } from "next/navigation";
import { StudentExam } from "../../LiveStudy";

export function generateStaticParams() { return [{ paperId: "aa" }]; }

export default async function PaperPage({ params }: PageProps<"/student/papers/[paperId]">) {
  if ((await params).paperId !== "aa") notFound();
  return <StudentExam />;
}
