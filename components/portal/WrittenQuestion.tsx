import type { SecBPartModelPoint } from "@/types/lms";

export function WrittenScenario({ scenario }: { scenario: string }) {
  return (
    <div className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
      {scenario.replace(/<p>/gi, "").replace(/<\/p>/gi, "\n\n")
        .replace(/<br\s*\/?>/gi, "\n").replace(/&amp;/g, "&").trim()}
    </div>
  );
}

export function MarkingGuide({ points }: { points: SecBPartModelPoint[] }) {
  return (
    <div className="space-y-3">
      {points.map((point, index) => (
        <div key={index} className="rounded-lg border border-border/70 bg-surface p-3.5 text-xs sm:text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-foreground">{point.h}</span>
            <span className="shrink-0 rounded bg-primary-10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
              {point.m} {point.m === 1 ? "mark" : "marks"}
            </span>
          </div>
          <p className="mt-1.5 leading-relaxed text-muted-foreground">{point.t}</p>
        </div>
      ))}
    </div>
  );
}
