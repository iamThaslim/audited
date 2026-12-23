import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCollections } from "@/lib/db";
import { PortalBreadcrumbs } from "@/components/portal/PortalHeader";

export default async function SectionBQuestionListPage({
  params,
}: {
  params: Promise<{ chapterSlug: string }>;
}) {
  const { chapterSlug } = await params;
  const user = await getCurrentSessionUser();
  const { chapters, secBQuestions, attempts } = await getCollections();

  const chapter = await chapters.findOne({
    paperCode: "AA-M27",
    slug: chapterSlug,
  });
  if (!chapter || !chapter.isUnlocked) {
    notFound();
  }

  const questions = await secBQuestions
    .find({ paperCode: "AA-M27", chapterSlug })
    .sort({ order: 1 })
    .toArray();

  const userAttempts = user
    ? await attempts
        .find({
          userId: user.id,
          paperCode: "AA-M27",
          chapterSlug,
          sectionType: "B",
        })
        .toArray()
    : [];

  const attemptCounts = new Map<string, number>();
  for (const att of userAttempts) {
    attemptCounts.set(att.caseId, (attemptCounts.get(att.caseId) ?? 0) + 1);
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
          {
            label: "Practice",
            href: `/portal/tutor/${chapter.slug}/practice`,
          },
          { label: "Section B" },
        ]}
      />

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Section B
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Chapter {chapter.number}: {chapter.title}. Written scenario
            questions with model answers and marking guides.
          </p>
        </div>
        <Link
          href={`/portal/tutor/${chapter.slug}/practice`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Link>
      </div>

      <div className="space-y-3">
        {questions.map((q, idx) => {
          const count = attemptCounts.get(q.caseId) ?? 0;
          const suggestedMin = Math.round(q.totalMarks * 1.8);
          return (
            <Link
              key={q.caseId}
              href={`/portal/tutor/${chapter.slug}/section-b/${q.caseId}`}
              className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-2xs transition-all hover:border-rose-300 hover:shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4 sm:items-center">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-sm font-bold text-white">
                  {idx + 1}
                </span>
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    {q.title}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {[
                      q.firm,
                      q.topic,
                      `${q.totalMarks} marks`,
                      `~${suggestedMin} min suggested`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                {count > 0 && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Submitted ({count})
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors group-hover:bg-rose-600 group-hover:text-white">
                  <span>Open</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
