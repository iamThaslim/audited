"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Markdown from "react-markdown";
import { clock, dayDuration, type Plan, type Progress, type Resource, type Step } from "@/lib/planner";
import { PortalBreadcrumbs } from "./PortalHeader";

const colors = ["#4856cf", "#078795", "#794ad5"];
const badges = {
  Learn: "bg-indigo-50 text-indigo-700", Recall: "bg-amber-100 text-amber-800",
  "Section A": "bg-cyan-50 text-cyan-800", "Section B": "bg-purple-50 text-purple-700",
  Close: "bg-emerald-50 text-emerald-700", Break: "bg-slate-100 text-slate-600",
};
const card = "rounded-2xl border border-border bg-surface p-5 sm:p-7";
const button = "inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold hover:bg-theme-muted cursor-pointer";

function Text({ content }: { content: string }) {
  return (
    <div className="study-markdown whitespace-pre-line text-sm leading-relaxed [&_ol]:list-decimal [&_ul]:list-disc">
      <Markdown skipHtml allowedElements={["p", "strong", "em", "ul", "ol", "li", "br"]} unwrapDisallowed>
        {content}
      </Markdown>
    </div>
  );
}

function Activity({ step, progress, resources, save, answer, setAnswer }: {
  step: Step;
  progress: Progress;
  resources: Resource[];
  save: (change: Progress) => Promise<void>;
  answer: string;
  setAnswer: (answer: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dirty = answer !== (progress.answer ?? "");
  async function submit(change: Progress) {
    setBusy(true);
    setError("");
    try {
      await save(dirty ? { ...change, answer } : change);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not save your progress.");
    } finally {
      setBusy(false);
    }
  }

  if (step.kind === "Break") return (
    <p className="rounded-lg bg-theme-muted px-4 py-3 text-sm italic text-muted-foreground sm:ml-24">
      {step.title} · {clock(step.time)} to {clock(step.time, step.minutes)}
    </p>
  );
  return (
    <article className="grid gap-2 sm:grid-cols-[5rem_1fr] sm:gap-4">
      <div className="flex items-center gap-2 sm:block sm:pt-3 sm:text-right">
        <p className="text-lg font-bold">{clock(step.time)}</p>
        <p className="text-xs text-muted-foreground">{step.minutes} min</p>
      </div>
      <div className={card + " space-y-4 sm:p-5"}>
        <span className={"inline-block rounded-full px-3 py-1 text-xs font-semibold " + badges[step.kind]}>{step.kind}</span>
        <h3 className="text-lg font-bold">{step.title}</h3>
        <Text content={step.instructions} />
        {step.kind === "Recall" && (
          <label className="block text-sm font-semibold">
            Write your answer here
            <textarea className="mt-2 block w-full rounded-xl border border-border p-3 font-normal"
              rows={5} maxLength={10000} value={answer} disabled={busy}
              placeholder="Type what you remember, as you would write it in the exam."
              onChange={event => setAnswer(event.target.value)} />
          </label>
        )}
        {step.details && (
          <details className="rounded-xl border border-border bg-slate-50 p-4">
            <summary className="cursor-pointer font-semibold text-primary">
              {step.kind === "Recall" ? "Check your answer" : "Open study notes"}
            </summary>
            <div className="mt-3"><Text content={step.details} /></div>
          </details>
        )}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <div className="flex flex-wrap items-center gap-2">
          {step.links.map(path => {
            const resource = resources.find(item => item.path === path);
            return resource?.unlocked ? (
              <Link key={path} href={path} target="_blank" rel="noopener noreferrer" className={button + " text-primary"}>
                {resource.label} <ArrowRight size={15} />
              </Link>
            ) : <span key={path} className="text-sm text-muted-foreground">{resource?.label || "Resource"} unavailable</span>;
          })}
          {step.kind === "Recall" && (
            <button type="button" className={button} disabled={busy || !dirty} onClick={() => submit({})}>
              {dirty ? "Save answer" : progress.answer ? "Answer saved" : "Save answer"}
            </button>
          )}
          <button type="button" aria-pressed={Boolean(progress.done)} disabled={busy}
            className={button + " ml-auto rounded-full " + (progress.done ? "bg-emerald-50 text-emerald-700" : "")}
            onClick={() => submit({ done: !progress.done })}>
            {progress.done && <Check size={16} />}
            {busy ? "Saving…" : progress.done ? "Done" : "Mark as done"}
          </button>
        </div>
      </div>
    </article>
  );
}

export function StudyPlanner({ plan, resources, revision, initial = {}, preview = false }: {
  plan: Plan;
  resources: Resource[];
  revision?: number;
  initial?: Record<string, Progress>;
  preview?: boolean;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const [progress, setProgress] = useState(initial);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const day = index === null ? undefined : plan.days[index];
  const color = colors[(index ?? 0) % colors.length];
  function goTo(next: number | null) {
    setIndex(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  async function save(stepId: string, change: Progress) {
    if (revision) {
      const response = await fetch("/api/portal/planner", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision, stepId, ...change }),
      });
      if (!response.ok) throw new Error((await response.json()).error || "Could not save your progress.");
    }
    setProgress(current => ({ ...current, [stepId]: { ...current[stepId], ...change } }));
  }
  function counts(steps: Step[]) {
    const tasks = steps.filter(item => item.kind !== "Break");
    const done = tasks.filter(item => progress[item.id]?.done).length;
    return { done, total: tasks.length, percent: tasks.length ? 100 * done / tasks.length : 0 };
  }
  const stats = counts(day?.steps ?? []);
  return (
    <div className="space-y-6">
      {!preview && <PortalBreadcrumbs items={[
        { label: "Home", href: "/portal" }, { label: "Exam training", href: "/portal/exam" },
        { label: "Study break planner" },
      ]} />}
      {day && index !== null ? <>
        <button type="button" className={button} onClick={() => goTo(null)}><ArrowLeft size={16} /> All days</button>
        <section className={card + " flex flex-wrap items-center gap-5 border-l-8"} style={{ borderLeftColor: color }}>
          <div className="min-w-0 flex-1 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color }}>
              Day {index + 1} of {plan.days.length} · {dayDuration(day)}
            </p>
            <h1 className="text-2xl font-bold sm:text-3xl">{day.title}</h1>
            <p className="text-muted-foreground">{day.description}</p>
            {day.goal && <p className="rounded-xl bg-theme-muted p-4 text-sm"><strong>Goal. </strong>{day.goal}</p>}
          </div>
          <div className="grid size-20 place-items-center rounded-full sm:size-24"
            style={{ background: "conic-gradient(" + color + " " + stats.percent + "%, #e2e8f0 0)" }}>
            <span className="grid size-16 place-items-center rounded-full bg-surface text-lg font-bold sm:size-20">
              {stats.done}/{stats.total}
            </span>
          </div>
        </section>
        {day.steps.map(step => (
          <Activity key={step.id} step={step} progress={progress[step.id] ?? {}} resources={resources}
            answer={answers[step.id] ?? progress[step.id]?.answer ?? ""}
            setAnswer={answer => setAnswers(current => ({ ...current, [step.id]: answer }))}
            save={change => save(step.id, change)} />
        ))}
        <div className="flex justify-between">
          {index > 0 && <button type="button" className={button} onClick={() => goTo(index - 1)}><ArrowLeft size={16} /> Day {index}</button>}
          <button type="button" className={button + " ml-auto"} onClick={() => goTo(index + 1 < plan.days.length ? index + 1 : null)}>
            {index + 1 < plan.days.length ? "Day " + (index + 2) : "All days"} <ArrowRight size={16} />
          </button>
        </div>
      </> : <>
        {!preview && <Link className={button} href="/portal/exam"><ArrowLeft size={16} /> Back</Link>}
        <section className="rounded-3xl bg-linear-to-br from-[#1e295b] via-[#116f85] to-[#19805c] p-7 text-white sm:p-12">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-200">Study break planner</p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">{plan.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-blue-50">{plan.description}</p>
        </section>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {plan.days.map((item, i) => {
            const count = counts(item.steps);
            const accent = colors[i % colors.length];
            return (
              <button key={i} type="button" onClick={() => goTo(i)}
                className={card + " flex cursor-pointer flex-col gap-3 border-t-[6px] text-left hover:shadow-md"}
                style={{ borderTopColor: accent }}>
                <span className="text-sm font-bold uppercase tracking-wide" style={{ color: accent }}>Day {i + 1}</span>
                <span className="text-xl font-bold">{item.title}</span>
                <span className="mb-auto text-sm leading-relaxed text-muted-foreground">{item.description}</span>
                <span className="mt-3 text-sm font-semibold" style={{ color: accent }}>{dayDuration(item)} · {count.done}/{count.total} steps</span>
                <span className="h-2 w-full overflow-hidden rounded-full bg-theme-muted">
                  <span className="block h-full rounded-full" style={{ width: count.percent + "%", background: accent }} />
                </span>
                <span className="inline-flex items-center gap-2 font-semibold" style={{ color: accent }}>
                  {count.done ? "Review" : "Start"} Day {i + 1}<ArrowRight size={16} />
                </span>
              </button>
            );
          })}
        </div>
        {plan.guidance && <section className={card}>
          <h2 className="mb-3 text-lg font-bold">How to use this plan</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
            {plan.guidance.split("\n").filter(Boolean).map((line, i) => <li key={i}>{line}</li>)}
          </ul>
        </section>}
      </>}
    </div>
  );
}
