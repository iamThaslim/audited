import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, BookOpen, Download } from "lucide-react";
import { getCollections } from "@/lib/db";
import { PortalBreadcrumbs } from "@/components/portal/PortalHeader";

export default async function ChapterNotesPage({
  params,
}: {
  params: Promise<{ chapterSlug: string }>;
}) {
  const { chapterSlug } = await params;
  const { chapters } = await getCollections();
  const chapter = await chapters.findOne({
    paperCode: "AA-M27",
    slug: chapterSlug,
  });

  if (!chapter || !chapter.isUnlocked) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PortalBreadcrumbs
        items={[
          { label: "Home", href: "/portal" },
          { label: "Exam training", href: "/portal/exam" },
          { label: "Tutor session", href: "/portal/tutor" },
          {
            label: `Chapter ${chapter.number}`,
            href: `/portal/tutor/${chapter.slug}`,
          },
          { label: "Notes" },
        ]}
      />

      {/* Primary Chapter Banner matching Screenshot 5 */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2838a8] via-[#3449c7] to-[#5648d2] p-7 text-white shadow-md sm:p-9">
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-200">
          PRIMARY CHAPTER {chapter.number}
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          {chapter.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-blue-100">
          {chapter.description}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs font-medium">
            <BookOpen className="h-3.5 w-3.5" />
            {chapter.syllabusCode}
          </span>

          {chapter.pdfUrl && (
            <a
              href={chapter.pdfUrl}
              download
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#2838a8] shadow-xs transition-colors hover:bg-blue-50"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download Chapter PDF</span>
            </a>
          )}

          <Link
            href={`/portal/tutor/${chapter.slug}/practice`}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/25"
          >
            <span>Go to Practice Questions</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      <div className="flex items-center justify-between">
        <Link
          href={`/portal/tutor/${chapter.slug}`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Chapter {chapter.number}</span>
        </Link>
      </div>

      {/* Embedded PDF Reader */}
      {chapter.pdfUrl ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
          <iframe
            src={chapter.pdfUrl}
            title={`Chapter ${chapter.number} Notes PDF`}
            className="h-[78vh] w-full"
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
          Notes PDF is not yet uploaded for this chapter.
        </div>
      )}
    </div>
  );
}
