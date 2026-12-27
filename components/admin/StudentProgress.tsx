"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { SubmissionReview } from "./SubmissionReview";

export interface AttemptRow {
  _id: string;
  username: string;
  studentName: string;
  chapterNumber: number;
  sectionType: "A" | "B";
  caseTitle: string;
  attemptNumber: number;
  score: number;
  maxScore: number;
  secondsTaken: number;
  submittedAt: string;
}

export function MentorProgress() {
  const [attempts, setAttempts] = useState<AttemptRow[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/attempts", { signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const data = await response.json();
        setAttempts(data.attempts);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load student progress. Refresh to try again.");
      });
    return () => controller.abort();
  }, []);

  if (error) return <p role="alert" className="text-sm text-red-700">{error}</p>;
  if (!attempts) return <p role="status" className="text-sm text-muted-foreground">Loading progress…</p>;
  return <StudentProgress attempts={attempts} />;
}

export function StudentProgress({ attempts }: { attempts: AttemptRow[] }) {
  const [reviewing, setReviewing] = useState<AttemptRow | null>(null);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface">
      {reviewing && <SubmissionReview attempt={reviewing} onClose={() => setReviewing(null)} />}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="border-b border-border bg-theme-muted text-xs font-semibold text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Chapter</th>
              <th className="px-4 py-3">Section</th>
              <th className="px-4 py-3">Case / Question</th>
              <th className="px-4 py-3">Score</th>
              <th className="px-4 py-3">Try #</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Submitted</th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((a) => (
              <tr
                key={a._id}
                className="border-b border-border/60 last:border-0"
              >
                <td className="px-4 py-3">
                  <p className="font-semibold text-foreground">
                    {a.studentName}
                  </p>
                  <p className="font-mono text-[11px] text-muted-foreground">
                    {a.username}
                  </p>
                </td>
                <td className="px-4 py-3">Ch {a.chapterNumber}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      a.sectionType === "A"
                        ? "bg-primary-10 text-primary"
                        : "bg-rose-50 text-rose-700"
                    )}
                  >
                    Section {a.sectionType}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium">{a.caseTitle}</td>
                <td className="px-4 py-3 font-semibold">
                  {a.sectionType === "A" ? `${a.score} / ${a.maxScore}` : (
                    <button
                      type="button"
                      className="cursor-pointer text-left font-semibold text-primary hover:underline"
                      onClick={() => setReviewing(a)}
                      aria-label={`View answer by ${a.studentName} for ${a.caseTitle}, attempt ${a.attemptNumber}`}
                    >
                      View answer
                      <span className="block text-xs font-normal text-muted-foreground">
                        {a.maxScore} marks
                      </span>
                    </button>
                  )}
                </td>
                <td className="px-4 py-3">#{a.attemptNumber}</td>
                <td className="px-4 py-3 font-mono text-xs">
                  {Math.floor(a.secondsTaken / 60)}m{" "}
                  {a.secondsTaken % 60}s
                </td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {new Date(a.submittedAt).toLocaleString()}
                </td>
              </tr>
            ))}
            {attempts.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-8 text-center text-sm text-muted-foreground"
                >
                  No student attempts recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
