"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { MarkingGuide, WrittenScenario } from "@/components/portal/WrittenQuestion";
import type { WrittenReview } from "@/types/lms";

function AnswerTable({ rows, headers }: { rows: string[][]; headers: string[] }) {
  const columns = rows.reduce((count, row) => Math.max(count, row.length), headers.length);
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-left text-sm">
        <thead className="bg-theme-muted">
          <tr>
            <th scope="col" className="p-3">Row</th>
            {Array.from({ length: columns }, (_, index) => (
              <th key={index} scope="col" className="min-w-44 p-3">
                {headers[index] || "Column " + (index + 1)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index} className="border-t border-border align-top">
              <th scope="row" className="p-3 text-muted-foreground">{index + 1}</th>
              {Array.from({ length: columns }, (_, column) => (
                <td key={column} className="whitespace-pre-wrap break-words p-3">
                  {row[column]?.trim() ? row[column] : <span className="text-muted-foreground">—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ReviewContent({ review }: { review: WrittenReview }) {
  const parts = review.question?.parts ?? [];
  const indexes = new Set(parts.map((_, index) => index));
  for (const answer of review.answers) indexes.add(answer.part);

  return (
    <div className="space-y-5">
      {review.source === "current" && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          This older submission uses the current question and marking guide. They may have changed since submission.
        </p>
      )}
      {review.source === "missing" && (
        <p className="text-sm text-muted-foreground">The original question is unavailable. Saved answers are shown by part.</p>
      )}
      {review.question && (
        <details className="rounded-xl border border-border p-4">
          <summary className="cursor-pointer font-semibold">Case scenario</summary>
          <div className="mt-3"><WrittenScenario scenario={review.question.scenario} /></div>
        </details>
      )}
      {!indexes.size && <p>No answers were recorded for this attempt.</p>}
      {[...indexes].sort((a, b) => a - b).map(index => {
        const part = parts[index];
        const answer = review.answers.find(item => item.part === index);
        const hasTable = answer?.rows?.some(row => row.some(cell => cell.trim()));
        return (
          <section key={index} className="space-y-3 rounded-xl border border-border p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-bold">Part {index + 1}</h3>
              {part && <span className="text-sm text-muted-foreground">{part.marks} marks</span>}
            </div>
            {part && <p className="text-sm font-medium">{part.req}</p>}
            {part?.note && <p className="text-sm italic text-muted-foreground">{part.note}</p>}
            <div className="space-y-2 rounded-lg bg-theme-muted p-4">
              <h4 className="text-sm font-semibold">Student’s answer</h4>
              {answer?.text?.trim() && (
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{answer.text}</p>
              )}
              {hasTable && answer?.rows && <AnswerTable rows={answer.rows} headers={part?.tpl?.cols ?? []} />}
              {!hasTable && !answer?.text?.trim() && <p className="text-sm italic text-muted-foreground">No answer submitted</p>}
            </div>
            {part?.model.length > 0 && (
              <details>
                <summary className="cursor-pointer text-sm font-semibold text-primary">Model answer and marking guide</summary>
                <div className="mt-3"><MarkingGuide points={part.model} /></div>
              </details>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function SubmissionReview({ attempt, onClose }: {
  attempt: { _id: string; studentName: string; username: string; chapterNumber: number; caseTitle: string; attemptNumber: number; submittedAt: string };
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [review, setReview] = useState<WrittenReview>();
  const [error, setError] = useState("");

  useEffect(() => {
    dialog.current?.showModal();
    const controller = new AbortController();
    fetch("/api/admin/attempts?id=" + encodeURIComponent(attempt._id), { signal: controller.signal })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setReview(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Could not load this submission. Close and try again.");
      });
    return () => controller.abort();
  }, [attempt._id]);

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="submission-title"
      className="m-auto max-h-[90dvh] w-[min(94vw,56rem)] rounded-2xl bg-surface text-foreground shadow-xl backdrop:bg-slate-950/45">
      <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-border bg-surface p-5">
        <div>
          <h2 id="submission-title" className="text-lg font-bold">{attempt.caseTitle} · Section B</h2>
          <p className="text-sm">{attempt.studentName} ({attempt.username})</p>
          <p className="text-xs text-muted-foreground">
            Chapter {attempt.chapterNumber} · Attempt {attempt.attemptNumber} · {new Date(attempt.submittedAt).toLocaleString()}
          </p>
        </div>
        <button type="button" aria-label="Close review" className="cursor-pointer p-2" onClick={() => dialog.current?.close()}>
          <X />
        </button>
      </header>
      <div className="p-4 sm:p-5">
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {review ? <ReviewContent review={review} /> : !error && <p role="status">Loading submission…</p>}
      </div>
    </dialog>
  );
}
