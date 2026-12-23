"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { SecBPartModelPoint } from "@/types/lms";

export interface ClientSecBPart {
  req: string;
  note?: string;
  marks: number;
  tpl: { cols: string[]; rows: number } | null;
}

export interface SecBClientProps {
  paperCode: string;
  chapterSlug: string;
  chapterNumber: number;
  caseId: string;
  title: string;
  firm: string;
  topic: string;
  totalMarks: number;
  scenarioHtml: string;
  parts: ClientSecBPart[];
}

interface SecBSubmitResponse {
  attemptNumber: number;
  maxScore: number;
  parts: { req: string; marks: number; model: SecBPartModelPoint[] }[];
}

export function SecBExamClient(props: SecBClientProps) {
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});
  const [tableAnswers, setTableAnswers] = useState<Record<number, string[][]>>(
    () => {
      const init: Record<number, string[][]> = {};
      props.parts.forEach((p, idx) => {
        if (p.tpl) {
          init[idx] = Array.from({ length: p.tpl.rows }, () =>
            Array.from({ length: p.tpl!.cols.length }, () => "")
          );
        }
      });
      return init;
    }
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SecBSubmitResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (submitted) return;
    const t = window.setInterval(() => setSecondsElapsed((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [submitted]);

  async function handleSubmit() {
    setSubmitting(true);
    setError("");

    const secBAnswers = props.parts.map((part, idx) =>
      part.tpl
        ? { part: idx, rows: tableAnswers[idx] ?? [] }
        : { part: idx, text: textAnswers[idx] ?? "" }
    );

    try {
      const res = await fetch("/api/portal/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sectionType: "B",
          paperCode: props.paperCode,
          chapterSlug: props.chapterSlug,
          chapterNumber: props.chapterNumber,
          caseId: props.caseId,
          secBAnswers,
          secondsTaken: secondsElapsed,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit answer");
        setSubmitting(false);
        return;
      }
      setSubmitted(data as SecBSubmitResponse);
    } catch {
      setError("Network error while submitting.");
    } finally {
      setSubmitting(false);
    }
  }

  const mins = Math.floor(secondsElapsed / 60);
  const secs = secondsElapsed % 60;
  const suggestedMins = Math.round(props.totalMarks * 1.8);

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="sticky top-16 z-30 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#0f172a] px-5 py-3.5 text-white shadow-md">
        <div className="flex items-center gap-3">
          <Link
            href={`/portal/tutor/${props.chapterSlug}/section-b`}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-sm font-bold sm:text-base">{props.title}</h1>
            <p className="text-[11px] text-slate-300">
              {[props.firm, `${props.totalMarks} marks`, `~${suggestedMins} min suggested`]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 font-mono text-xs font-semibold">
            <Clock className="h-3.5 w-3.5" />
            <span>
              {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
            </span>
          </div>

          {!submitted && (
            <Button
              onClick={() => void handleSubmit()}
              disabled={submitting}
              size="sm"
              className="h-9 px-4 text-xs font-semibold"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{submitting ? "Submitting..." : "Submit & View Model Answer"}</span>
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {submitted && (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-4 w-4" />
            <span>
              Submitted (Attempt #{submitted.attemptNumber}). Compare your
              response with the tutor&apos;s model answer below.
            </span>
          </div>
          <Link
            href={`/portal/tutor/${props.chapterSlug}/section-b`}
            className="font-semibold underline"
          >
            Back to list
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Scenario Left */}
        <aside className="rounded-2xl border border-border bg-surface p-6 shadow-2xs lg:sticky lg:top-36 lg:col-span-5 lg:max-h-[calc(100vh-10rem)] lg:overflow-y-auto">
          <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-600">
            Scenario
          </p>
          <div
            className="space-y-3 text-sm leading-relaxed text-foreground/90 [&_p]:mb-3"
            dangerouslySetInnerHTML={{ __html: props.scenarioHtml }}
          />
        </aside>

        {/* Written Response Right */}
        <div className="space-y-6 lg:col-span-7">
          {props.parts.map((part, pIdx) => {
            const modelPart = submitted?.parts[pIdx];
            return (
              <div
                key={pIdx}
                className="rounded-2xl border border-border bg-surface p-6 shadow-2xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-sm font-bold leading-snug text-foreground sm:text-base">
                    {part.req}
                  </h2>
                  <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-rose-700">
                    {part.marks} marks
                  </span>
                </div>
                {part.note && (
                  <p className="mt-1.5 text-xs italic text-muted-foreground">
                    {part.note}
                  </p>
                )}

                {part.tpl ? (
                  <div className="mt-4 overflow-x-auto rounded-xl border border-border">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead className="bg-theme-muted">
                        <tr>
                          {part.tpl.cols.map((col, cIdx) => (
                            <th
                              key={cIdx}
                              className="border-b border-border px-3 py-2.5 font-semibold"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(tableAnswers[pIdx] ?? []).map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className="border-b border-border/60 last:border-0"
                          >
                            {row.map((val, cIdx) => (
                              <td key={cIdx} className="p-2">
                                <textarea
                                  rows={3}
                                  disabled={Boolean(submitted)}
                                  value={val}
                                  onChange={(e) => {
                                    const copy = (tableAnswers[pIdx] ?? []).map(
                                      (r) => [...r]
                                    );
                                    copy[rIdx][cIdx] = e.target.value;
                                    setTableAnswers((prev) => ({
                                      ...prev,
                                      [pIdx]: copy,
                                    }));
                                  }}
                                  placeholder={`Enter ${part.tpl!.cols[cIdx].toLowerCase()}...`}
                                  className="w-full rounded-lg border border-border bg-surface p-2 text-xs outline-none focus:border-primary"
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <textarea
                    rows={7}
                    disabled={Boolean(submitted)}
                    value={textAnswers[pIdx] ?? ""}
                    onChange={(e) =>
                      setTextAnswers((prev) => ({
                        ...prev,
                        [pIdx]: e.target.value,
                      }))
                    }
                    placeholder="Type your exam-style answer here..."
                    className="mt-4 w-full rounded-xl border border-border bg-surface p-3.5 text-sm leading-relaxed outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
                  />
                )}

                {modelPart && (
                  <div className="mt-5 rounded-xl border border-primary/20 bg-[#f8faff] p-5">
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                      Model Answer &amp; Marking Guide
                    </p>
                    <div className="mt-3 space-y-3">
                      {modelPart.model.map((pt, mIdx) => (
                        <div
                          key={mIdx}
                          className="rounded-lg border border-border/70 bg-surface p-3.5 text-xs sm:text-sm"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-foreground">
                              {pt.h}
                            </span>
                            <span className="rounded bg-primary-10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                              {pt.m} {pt.m === 1 ? "mark" : "marks"}
                            </span>
                          </div>
                          <p className="mt-1.5 leading-relaxed text-muted-foreground">
                            {pt.t}
                          </p>
                        </div>
                      ))}
                    </div>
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
