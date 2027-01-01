import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentSessionUser } from "@/lib/auth";
import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import { getCollections } from "@/lib/db";
import { PortalBreadcrumbs } from "@/components/portal/PortalHeader";
import { cn } from "@/lib/utils";
import type { ChapterDoc } from "@/types/lms";

const BADGE_COLORS: Record<ChapterDoc["accentColor"], string> = {
  blue: "bg-[#3981F6] text-white",
  teal: "bg-teal-600 text-white",
  purple: "bg-purple-600 text-white",
  amber: "bg-amber-500 text-white",
};

const ARROW_COLORS: Record<ChapterDoc["accentColor"], string> = {
  blue: "text-[#3981F6]",
  teal: "text-teal-600",
  purple: "text-purple-600",
  amber: "text-amber-500",
};

export default async function TutorChaptersPage() {
  const user = await getCurrentSessionUser();
  if (!user || user.role === "MENTOR") notFound();
  const { chapters } = await getCollections();
  const list = await chapters
    .find({ paperCode: "AA-M27" }, { projection: { notesPdf: 0, bank: 0 } })
    .sort({ number: 1 })
    .toArray();

  const groups = new Map<string, ChapterDoc[]>();
  for (const chapter of list) {
    if (!chapter.isUnlocked) continue;
    const heading = chapter.partTitle === "Chapters to follow" ? "Further chapters" : chapter.partTitle;
    const group = groups.get(heading) ?? [];
    group.push(chapter);
    groups.set(heading, group);
  }
  const locked = list.filter((c) => !c.isUnlocked);

  return (
    <div>
      <PortalBreadcrumbs
        items={[
          { label: "Home", href: "/portal" },
          { label: "Exam training", href: "/portal/exam" },
          { label: "Tutor session" },
        ]}
      />

      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Tutor session
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Select a chapter.
          </p>
        </div>
        <Link
          href="/portal/exam"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Link>
      </div>

      {/* Unlocked Chapters */}
      {Array.from(groups, ([heading, unlocked]) => (
        <section key={heading} className="mb-8 space-y-4">
          <h2 className="border-b border-border pb-2 text-sm font-bold text-foreground">
            {heading}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {unlocked.map((ch) => (
              <Link
                key={ch.slug}
                href={`/portal/tutor/${ch.slug}`}
                className="group flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-5 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <span
                    className={cn(
                      "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold",
                      BADGE_COLORS[ch.accentColor]
                    )}
                  >
                    {ch.number}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold leading-snug text-foreground">
                      {ch.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {ch.syllabusCode}
                    </p>
                  </div>
                </div>
                <ArrowRight
                  className={cn(
                    "h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1",
                    ARROW_COLORS[ch.accentColor]
                  )}
                />
              </Link>
            ))}
          </div>
        </section>
      ))}

      {/* Locked / Coming Soon Chapters */}
      {locked.length > 0 && (
        <section className="mt-10 space-y-4">
          <h2 className="border-b border-border pb-2 text-sm font-bold text-foreground">
            Chapters to follow
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {locked.map((ch) => (
              <div
                key={ch.slug}
                aria-disabled="true"
                className="flex items-center justify-between gap-4 rounded-xl border border-border/70 bg-surface/60 p-5 opacity-65"
              >
                <div className="flex items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-base font-bold text-slate-500">
                    {ch.number}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold leading-snug text-slate-600">
                      {ch.title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Coming soon
                    </p>
                  </div>
                </div>
                <Lock className="h-4 w-4 shrink-0 text-slate-400" />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
