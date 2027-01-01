"use client";

import { useState } from "react";
import type { SecBPartModelPoint } from "@/types/lms";

export function ExamFeedback({ attemptId, part, points, marks }: {
  attemptId: string; part?: number; points?: SecBPartModelPoint[]; marks?: number;
}) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [checked, setChecked] = useState<number[]>([]);
  async function requestReview() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/portal/feedback", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attemptId, part }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setFeedback(data.explanation ?? data.feedback);
      setChecked(data.matched ?? []);
    } catch {
      setError("AI feedback is unavailable. Try again later.");
    } finally {
      setBusy(false);
    }
  }
  const score = points?.reduce((sum, point, i) => sum + (checked.includes(i) ? point.m : 0), 0) ?? 0;
  return (
    <div className="mt-4 space-y-3 rounded-xl border border-border bg-surface p-4 text-sm">
      {!feedback && <button type="button" className="cursor-pointer font-semibold text-primary" disabled={busy} onClick={requestReview}>
        {busy ? "Reviewing…" : points ? "Mark my answer with AI" : "Explain my mistakes with AI"}
      </button>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {feedback && <p className="whitespace-pre-wrap leading-relaxed">{feedback}</p>}
      {feedback && points && <>
        <p className="font-semibold">Suggested points · Adjust the ticks to check your own work</p>
        {points.map((point, index) => (
          <label className="flex items-start gap-2" key={index}>
            <input className="mt-1" type="checkbox" checked={checked.includes(index)} onChange={event =>
              setChecked(event.target.checked ? [...checked, index] : checked.filter(i => i !== index))} />
            {point.h} ({point.m})
          </label>
        ))}
        <p className="font-semibold">Self-check {Math.min(score, marks ?? score)} / {marks} marks</p>
      </>}
    </div>
  );
}
