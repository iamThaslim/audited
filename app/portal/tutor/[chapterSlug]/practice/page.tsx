import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, FileCheck2, ListChecks } from "lucide-react";
import { getPortalChapter, getPractice } from "@/lib/portal-chapters";
import { PortalBreadcrumbs } from "@/components/portal/PortalHeader";

export default async function PracticeMenuPage({
  params,
}: {
  params: Promise<{ chapterSlug: string }>;
}) {
  const { chapterSlug } = await params;
  const chapter = await getPortalChapter(chapterSlug);
  if (!chapter) notFound();

  const { cases, questions } = await getPractice(chapter);
  const secACount = cases.length;
  const secBCount = questions.length;
  if (!secACount && !secBCount) notFound();
  const marks = questions.map(item => item.totalMarks);
  const minMarks = Math.min(...marks);
  const maxMarks = Math.max(...marks);

  return (
    <div>
      <PortalBreadcrumbs
        items={[
          { label: "Home", href: "/portal" },
          { label: "Exam training", href: "/portal/exam" },
          { label: "Tutor session", href: "/portal/tutor" },
          {
            label: `Chapter ${chapter.number}`,
            href: `/portal/tutor/${chapter.slug}`,
          },
          { label: "Practice questions" },
        ]}
      />

      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Practice questions
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Chapter {chapter.number}: {chapter.title}. Choose a section.
          </p>
        </div>
        <Link
          href={`/portal/tutor/${chapter.slug}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {secACount > 0 && (
          <Link
            href={`/portal/tutor/${chapter.slug}/section-a`}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-10 text-primary">
                <ListChecks className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground">
                Section A
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {secACount} timed {secACount === 1 ? "case" : "cases"} from the
                Exam Kit and past exams, each with five 2-mark objective test
                questions (10 minutes per case).
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              <span>Open</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        )}
        {secBCount > 0 && (
          <Link
            href={`/portal/tutor/${chapter.slug}/section-b`}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:border-rose-300 hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <FileCheck2 className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground">
                Section B
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {secBCount} written {secBCount === 1 ? "question" : "questions"},{" "}
                {minMarks === maxMarks ? minMarks : `${minMarks}–${maxMarks}`} marks each,
                with model answers and marking guides.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-rose-600">
              <span>Open</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
