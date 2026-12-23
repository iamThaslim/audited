import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCollections } from "@/lib/db";
import { PortalBreadcrumbs } from "@/components/portal/PortalHeader";

export default async function SectionACaseListPage({
  params,
}: {
  params: Promise<{ chapterSlug: string }>;
}) {
  const { chapterSlug } = await params;
  const user = await getCurrentSessionUser();
  const { chapters, secACases, attempts } = await getCollections();

  const chapter = await chapters.findOne({
    paperCode: "AA-M27",
    slug: chapterSlug,
  });
  if (!chapter || !chapter.isUnlocked) {
    notFound();
  }

  const cases = await secACases
    .find({ paperCode: "AA-M27", chapterSlug })
    .sort({ order: 1 })
    .toArray();

  const userAttempts = user
    ? await attempts
        .find({
          userId: user.id,
          paperCode: "AA-M27",
          chapterSlug,
          sectionType: "A",
        })
        .sort({ submittedAt: -1 })
        .toArray()
    : [];

  const bestByCase = new Map<string, { score: number; max: number; count: number }>();
  for (const att of userAttempts) {
    const prev = bestByCase.get(att.caseId);
    if (!prev) {
      bestByCase.set(att.caseId, {
        score: att.score,
        max: att.maxScore,
        count: 1,
      });
    } else {
      bestByCase.set(att.caseId, {
        score: Math.max(prev.score, att.score),
        max: att.maxScore,
        count: prev.count + 1,
      });
    }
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
          { label: "Section A" },
        ]}
      />

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Section A
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Chapter {chapter.number}: {chapter.title}. Each case is a scenario
            with five 2-mark questions, timed at 10 minutes, as in the exam.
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

      {/* Instructions Box matching Screenshot 7 */}
      <div className="rounded-xl border border-border bg-surface p-5 text-sm leading-relaxed text-muted-foreground shadow-2xs">
        Each case has <strong className="text-foreground">10 minutes</strong>{" "}
        for its five questions. The timer starts when you open a case. Your
        answers lock when you press{" "}
        <strong className="text-foreground">Lock answers</strong> or when time
        runs out, and then you see your score and the correct answers with
        explanations. You can <strong className="text-foreground">redo</strong>{" "}
        a case with a fresh timer; your earlier scores are saved.
      </div>

      <div className="space-y-3">
        {cases.map((c, idx) => {
          const stats = bestByCase.get(c.caseId);
          return (
            <Link
              key={c.caseId}
              href={`/portal/tutor/${chapter.slug}/section-a/${c.caseId}`}
              className="group flex flex-col justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-2xs transition-all hover:border-primary/40 hover:shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4 sm:items-center">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white">
                  {idx + 1}
                </span>
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    {c.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {[c.firm, c.topic, c.session].filter(Boolean).join(" · ")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                {stats && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Best: {stats.score}/{stats.max} ({stats.count}{" "}
                    {stats.count === 1 ? "try" : "tries"})
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-10 px-3.5 py-2 text-xs font-semibold text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <span>Start</span>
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
