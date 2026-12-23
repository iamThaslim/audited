import { Suspense } from "react";
import { LiveNotes } from "@/app/student/LiveStudy";

export default function NotesPage({ params }: PageProps<"/student/papers/aa/tuition/[chapterId]/notes">) {
  return <Suspense fallback={<p>Loading notes…</p>}><Notes params={params} /></Suspense>;
}

async function Notes({ params }: Pick<PageProps<"/student/papers/aa/tuition/[chapterId]/notes">, "params">) {
  return <LiveNotes chapterId={(await params).chapterId} />;
}
