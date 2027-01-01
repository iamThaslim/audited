"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExamFeedback } from "./ExamFeedback";
import { cn } from "@/lib/utils";
import type { ScenarioBlock } from "@/types/lms";

export type ClientSecAQuestion =
  | { type: "mcq"; q: string; opts: string[] }
  | { type: "multi"; q: string; opts: string[] }
  | { type: "tbl"; q: string; cols: string[]; rows: string[] }
  | { type: "sel"; q: string; fields: [string, string[]][] };

export interface SecAClientProps {
  paperCode: string;
  chapterSlug: string;
  chapterNumber: number;
  caseId: string;
  name: string;
  firm: string;
  session: string;
  durationSec: number;
  sc: ScenarioBlock[];
  qs: ClientSecAQuestion[];
}

interface GradedSolution {
  ans: number | number[];
  explanation: string;
}

interface LockResponse {
  attemptId?: string;
  aiAvailable?: boolean;
  attemptNumber: number;
  score: number;
  maxScore: number;
  secAResults: { q: number; correct: boolean }[];
  solutions: GradedSolution[];
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function ScenarioRenderer({ blocks }: { blocks: ScenarioBlock[] }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed text-foreground/90">
      {blocks.map((block, idx) => {
        if ("h" in block) {
          return (
            <h3
              key={idx}
              className="pt-2 text-sm font-bold tracking-tight text-foreground"
            >
              {block.h}
            </h3>
          );
        }
        if ("p" in block) {
          return <p key={idx}>{block.p}</p>;
        }
        if ("ul" in block) {
          return (
            <ul key={idx} className="list-disc space-y-1.5 pl-5">
              {block.ul.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          );
        }
        if ("ol" in block) {
          return (
            <ol key={idx} className="list-decimal space-y-1.5 pl-5">
              {block.ol.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ol>
          );
        }
        if ("table" in block && block.table.length > 0) {
          const [header, ...rows] = block.table;
          return (
            <div key={idx} className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-left text-xs">
                <thead className="bg-theme-muted font-semibold text-foreground">
                  <tr>
                    {header.map((cell, cIdx) => (
                      <th key={cIdx} className="border-b border-border px-3 py-2">
                        {cell}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, rIdx) => (
                    <tr key={rIdx} className="border-b border-border/60 last:border-0">
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-2">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return null;
      })}
    </div>
  );
}

function createInitialAnswers(qs: ClientSecAQuestion[]): unknown[] {
  return qs.map((q) => {
    if (q.type === "mcq") return null;
    if (q.type === "multi") return [];
    if (q.type === "tbl") return q.rows.map(() => null);
    if (q.type === "sel") return q.fields.map(() => null);
    return null;
  });
}

export function SecAExamClient(props: SecAClientProps) {
  const [started, setStarted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(props.durationSec);
  const [answers, setAnswers] = useState<unknown[]>(() =>
    createInitialAnswers(props.qs)
  );
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<LockResponse | null>(null);
  const [error, setError] = useState("");

  const submitExam = useCallback(
    async (timeUp: boolean) => {
      if (submitting || result) return;
      setSubmitting(true);
      setError("");

      try {
        const res = await fetch("/api/portal/attempts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sectionType: "A",
            paperCode: props.paperCode,
            chapterSlug: props.chapterSlug,
            chapterNumber: props.chapterNumber,
            caseId: props.caseId,
            answers,
            secondsTaken: props.durationSec - secondsLeft,
            timeUp,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Could not save attempt");
          setSubmitting(false);
          return;
        }
        setResult(data as LockResponse);
      } catch {
        setError("Network error while saving attempt.");
      } finally {
        setSubmitting(false);
      }
    },
    [
      answers,
      props.caseId,
      props.chapterNumber,
      props.chapterSlug,
      props.durationSec,
      props.paperCode,
      result,
      secondsLeft,
      submitting,
    ]
  );

  useEffect(() => {
    if (!started || result) return;

    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void submitExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [started, result, submitExam]);

  function handleRedo() {
    setAnswers(createInitialAnswers(props.qs));
    setSecondsLeft(props.durationSec);
    setResult(null);
    setError("");
    setStarted(true);
  }

  // Confirmation Modal before starting timer (fixes missing Start button bug!)
  if (!started) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between rounded-2xl bg-[#0f172a] px-6 py-4 text-white">
          <div className="flex items-center gap-4">
            <Link
              href={`/portal/tutor/${props.chapterSlug}/section-a`}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-base font-bold">{props.name}</h1>
              <p className="text-xs text-slate-300">{props.session}</p>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-md rounded-2xl border border-border bg-surface p-7 shadow-lg">
          <h2 className="text-xl font-bold text-foreground">
            Start {props.name}?
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            You will have <strong className="text-foreground">10 minutes</strong>{" "}
            for {props.qs.length} questions. The timer can&apos;t be paused.
          </p>

          <div className="mt-6 flex items-center justify-end gap-3">
            <Link
              href={`/portal/tutor/${props.chapterSlug}/section-a`}
              className="inline-flex h-9 items-center rounded-md border border-border px-4 text-sm font-medium text-foreground hover:bg-theme-muted"
            >
              Cancel
            </Link>
            <Button onClick={() => setStarted(true)} size="md">
              Start Exam
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Sticky Exam Bar */}
      <div className="sticky top-16 z-30 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0f172a] px-5 py-3.5 text-white shadow-md">
        <div className="flex items-center gap-3">
          <Link
            href={`/portal/tutor/${props.chapterSlug}/section-a`}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-sm font-bold sm:text-base">{props.name}</h1>
            <p className="text-[11px] text-slate-300">
              {props.firm ? `${props.firm} · ` : ""}
              {props.session}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-sm font-bold",
              secondsLeft <= 120 && !result
                ? "bg-red-500/20 text-red-300"
                : "bg-white/10 text-white"
            )}
          >
            <Clock className="h-4 w-4" />
            <span>{formatTimer(secondsLeft)}</span>
          </div>

          {!result ? (
            <Button
              onClick={() => void submitExam(false)}
              disabled={submitting}
              size="sm"
              className="h-9 px-4 text-xs font-semibold"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{submitting ? "Saving..." : "Lock answers"}</span>
            </Button>
          ) : (
            <Button
              onClick={handleRedo}
              size="sm"
              className="h-9 px-4 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Redo Case</span>
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Score Summary Banner after locking */}
      {result && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-primary/25 bg-primary-10 p-5">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
              Attempt #{result.attemptNumber} Locked &amp; Saved
            </p>
            <h2 className="mt-1 text-2xl font-bold text-foreground">
              Score: {result.score} / {result.maxScore} marks (
              {Math.round((result.score / result.maxScore) * 100)}%)
            </h2>
          </div>
          <Link
            href={`/portal/tutor/${props.chapterSlug}/section-a`}
            className="text-sm font-semibold text-primary hover:underline"
          >
            Back to all cases →
          </Link>
        </div>
      )}

      {result?.aiAvailable && result.attemptId && result.score < result.maxScore && (
        <ExamFeedback attemptId={result.attemptId} key={result.attemptId} />
      )}

      {/* Split Exam Layout: Scenario Left, 5 Questions Right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <aside className="rounded-2xl border border-border bg-surface p-6 shadow-2xs lg:sticky lg:top-36 lg:col-span-5 lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto">
          <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-primary">
            Scenario
          </p>
          <ScenarioRenderer blocks={props.sc} />
        </aside>

        <div className="space-y-5 lg:col-span-7">
          {props.qs.map((q, qIdx) => {
            const graded = result?.secAResults[qIdx];
            const solution = result?.solutions[qIdx];
            const locked = Boolean(result);

            return (
              <div
                key={qIdx}
                className={cn(
                  "rounded-2xl border bg-surface p-6 shadow-2xs",
                  graded
                    ? graded.correct
                      ? "border-emerald-300"
                      : "border-red-300"
                    : "border-border"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-mono text-xs font-semibold uppercase tracking-wide text-primary">
                    Question {qIdx + 1} · 2 marks
                  </span>
                  {graded && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                        graded.correct
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      )}
                    >
                      {graded.correct ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" /> Incorrect
                        </>
                      )}
                    </span>
                  )}
                </div>

                <p className="mt-2 whitespace-pre-line text-sm font-semibold leading-relaxed text-foreground">
                  {q.q}
                </p>

                {/* MCQ */}
                {q.type === "mcq" && (
                  <div className="mt-4 space-y-2">
                    {q.opts.map((opt, oIdx) => {
                      const selected = answers[qIdx] === oIdx;
                      const isCorrectOpt = solution && solution.ans === oIdx;
                      return (
                        <label
                          key={oIdx}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition-colors",
                            locked && isCorrectOpt
                              ? "border-emerald-400 bg-emerald-50/60"
                              : locked && selected && !isCorrectOpt
                                ? "border-red-300 bg-red-50/60"
                                : selected
                                  ? "border-primary bg-primary-10/60"
                                  : "border-border hover:bg-theme-muted"
                          )}
                        >
                          <input
                            type="radio"
                            name={`q-${qIdx}`}
                            disabled={locked}
                            checked={selected}
                            onChange={() => {
                              const next = [...answers];
                              next[qIdx] = oIdx;
                              setAnswers(next);
                            }}
                            className="mt-1 accent-primary"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {/* MULTI */}
                {q.type === "multi" && (
                  <div className="mt-4 space-y-2">
                    {q.opts.map((opt, oIdx) => {
                      const arr = Array.isArray(answers[qIdx])
                        ? (answers[qIdx] as number[])
                        : [];
                      const selected = arr.includes(oIdx);
                      const correctArr = Array.isArray(solution?.ans)
                        ? solution.ans
                        : [];
                      const isCorrectOpt = correctArr.includes(oIdx);

                      return (
                        <label
                          key={oIdx}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition-colors",
                            locked && isCorrectOpt
                              ? "border-emerald-400 bg-emerald-50/60"
                              : locked && selected && !isCorrectOpt
                                ? "border-red-300 bg-red-50/60"
                                : selected
                                  ? "border-primary bg-primary-10/60"
                                  : "border-border hover:bg-theme-muted"
                          )}
                        >
                          <input
                            type="checkbox"
                            disabled={locked}
                            checked={selected}
                            onChange={() => {
                              const next = [...answers];
                              const curr = Array.isArray(next[qIdx])
                                ? [...(next[qIdx] as number[])]
                                : [];
                              if (curr.includes(oIdx)) {
                                next[qIdx] = curr.filter((x) => x !== oIdx);
                              } else {
                                next[qIdx] = [...curr, oIdx];
                              }
                              setAnswers(next);
                            }}
                            className="mt-1 accent-primary"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {/* TBL (Matrix Radio Table) */}
                {q.type === "tbl" && (
                  <div className="mt-4 overflow-x-auto rounded-xl border border-border">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-theme-muted">
                        <tr>
                          <th className="border-b border-border px-3 py-2.5 font-semibold">
                            Statement
                          </th>
                          {q.cols.map((col, cIdx) => (
                            <th
                              key={cIdx}
                              className="border-b border-border px-3 py-2.5 text-center font-semibold"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {q.rows.map((rowText, rIdx) => {
                          const rowAnswers = Array.isArray(answers[qIdx])
                            ? (answers[qIdx] as (number | null)[])
                            : [];
                          const chosen = rowAnswers[rIdx];
                          const correctRowAns = Array.isArray(solution?.ans)
                            ? solution.ans[rIdx]
                            : undefined;

                          return (
                            <tr
                              key={rIdx}
                              className="border-b border-border/60 last:border-0"
                            >
                              <td className="px-3 py-2.5">{rowText}</td>
                              {q.cols.map((_, cIdx) => {
                                const isChosen = chosen === cIdx;
                                const isRight =
                                  locked && correctRowAns === cIdx;
                                return (
                                  <td
                                    key={cIdx}
                                    className={cn(
                                      "px-3 py-2.5 text-center",
                                      isRight && "bg-emerald-50",
                                      locked &&
                                        isChosen &&
                                        !isRight &&
                                        "bg-red-50"
                                    )}
                                  >
                                    <input
                                      type="radio"
                                      name={`q-${qIdx}-r-${rIdx}`}
                                      disabled={locked}
                                      checked={isChosen}
                                      onChange={() => {
                                        const next = [...answers];
                                        const copy = Array.isArray(next[qIdx])
                                          ? [...(next[qIdx] as (number | null)[])]
                                          : q.rows.map(() => null);
                                        copy[rIdx] = cIdx;
                                        next[qIdx] = copy;
                                        setAnswers(next);
                                      }}
                                      className="accent-primary"
                                    />
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* SEL (Dropdown Select Fields) */}
                {q.type === "sel" && (
                  <div className="mt-4 space-y-3">
                    {q.fields.map(([label, options], fIdx) => {
                      const fieldAnswers = Array.isArray(answers[qIdx])
                        ? (answers[qIdx] as (number | null)[])
                        : [];
                      const chosen = fieldAnswers[fIdx];
                      const correctFieldAns = Array.isArray(solution?.ans)
                        ? solution.ans[fIdx]
                        : undefined;

                      return (
                        <div
                          key={fIdx}
                          className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                        >
                          <label className="text-sm font-medium text-foreground">
                            {label}
                          </label>
                          <select
                            disabled={locked}
                            value={chosen ?? ""}
                            onChange={(e) => {
                              const val =
                                e.target.value === ""
                                  ? null
                                  : Number(e.target.value);
                              const next = [...answers];
                              const copy = Array.isArray(next[qIdx])
                                ? [...(next[qIdx] as (number | null)[])]
                                : q.fields.map(() => null);
                              copy[fIdx] = val;
                              next[qIdx] = copy;
                              setAnswers(next);
                            }}
                            className={cn(
                              "h-9 w-full rounded-lg border bg-surface px-3 text-sm sm:w-72",
                              locked && chosen === correctFieldAns
                                ? "border-emerald-400 bg-emerald-50"
                                : locked && chosen !== correctFieldAns
                                  ? "border-red-300 bg-red-50"
                                  : "border-border"
                            )}
                          >
                            <option value="">Select answer...</option>
                            {options.map((opt, oIdx) => (
                              <option key={oIdx} value={oIdx}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Explanation after locking */}
                {solution && (
                  <div className="mt-4 rounded-xl border border-border bg-theme-muted p-4 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                    <span className="font-semibold text-foreground">
                      Explanation:{" "}
                    </span>
                    {solution.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
