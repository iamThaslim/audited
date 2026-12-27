import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, FileText, PenLine } from "lucide-react";
import { getPortalChapter, hasNotes, getPractice } from "@/lib/portal-chapters";
import { PortalBreadcrumbs } from "@/components/portal/PortalHeader";

export default async function ChapterHubPage({
  params,
}: {
  params: Promise<{ chapterSlug: string }>;
}) {
  const { chapterSlug } = await params;
  const chapter = await getPortalChapter(chapterSlug);
  if (!chapter) notFound();
  const { cases, questions } = await getPractice(chapter);
  const sections = [cases.length && "Section A", questions.length && "Section B"].filter(Boolean);

  return (
    <div>
      <PortalBreadcrumbs
        items={[
          { label: "Home", href: "/portal" },
          { label: "Exam training", href: "/portal/exam" },
          { label: "Tutor session", href: "/portal/tutor" },
          { label: `Chapter ${chapter.number}` },
        ]}
      />

      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Chapter {chapter.number}: {chapter.title}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {chapter.syllabusCode}
          </p>
        </div>
        <Link
          href="/portal/tutor"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {hasNotes(chapter) && (
          <Link
            href={`/portal/tutor/${chapter.slug}/notes`}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-10 text-primary">
                <FileText className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground">
                Notes
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                The chapter notes, with diagrams and Section B style examples.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
              <span>Open</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        )}
        {sections.length > 0 && (
          <Link
            href={`/portal/tutor/${chapter.slug}/practice`}
            className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:border-purple-300 hover:shadow-md"
          >
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <PenLine className="h-6 w-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground">
                Practice questions
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {sections.join(" and ")} questions in
                the exam screen format.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-purple-600">
              <span>Open</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        )}
        {!hasNotes(chapter) && !sections.length && <p>Chapter materials are coming soon.</p>}
      </div>
    </div>
  );
}
