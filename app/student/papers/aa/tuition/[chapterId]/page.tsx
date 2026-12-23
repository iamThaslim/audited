import { Suspense } from "react";
import { LiveCatalogue } from "@/app/student/LiveStudy";

export default function TuitionChapterPage({ params }: PageProps<"/student/papers/aa/tuition/[chapterId]">) {
  return <Suspense fallback={<p>Loading chapter…</p>}><Chapter params={params} /></Suspense>;
}

async function Chapter({ params }: Pick<PageProps<"/student/papers/aa/tuition/[chapterId]">, "params">) {
  return <LiveCatalogue chapterId={(await params).chapterId} />;
}
