"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { starterPlan } from "@/data/study-planner";
import { planSchema, stepTypes, type Day, type Plan, type Resource, type Step } from "@/lib/planner";
import { StudyPlanner } from "@/components/portal/StudyPlanner";

const button = "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold cursor-pointer hover:bg-theme-muted disabled:opacity-50";
const input = "mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal";
const panel = "space-y-4 rounded-2xl border border-border bg-surface p-4 sm:p-6";

function Field({ label, value, change, rows }: {
  label: string; value: string; change: (value: string) => void; rows?: number;
}) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      {rows ? <textarea rows={rows} className={input} value={value} onChange={e => change(e.target.value)} />
        : <input className={input} value={value} onChange={e => change(e.target.value)} />}
    </label>
  );
}

function newStep(): Step {
  return { id: crypto.randomUUID(), kind: "Learn", time: "09:00", minutes: 30,
    title: "", instructions: "", details: "", links: [] };
}

function StepEditor({ step, resources, update }: {
  step: Step; resources: Resource[]; update: (patch: Partial<Step>) => void;
}) {
  const options = resources.filter(item => item.kind === step.kind || (step.kind === "Recall" && item.kind === "Learn"));
  return (
    <div className="mt-4 space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold">Type
          <select className={input} value={step.kind} onChange={e => update({ kind: e.target.value as Step["kind"], links: [] })}>
            {stepTypes.map(kind => <option key={kind}>{kind}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Start time
          <input type="time" className={input} value={step.time} onChange={e => update({ time: e.target.value })} />
        </label>
        <label className="text-sm font-semibold">Minutes
          <input type="number" min={1} max={1440} className={input} value={step.minutes || ""}
            onChange={e => update({ minutes: Number(e.target.value) })} />
        </label>
      </div>
      <Field label="Step title" value={step.title} change={title => update({ title })} />
      {step.kind !== "Break" && <>
        <Field label="Instructions" value={step.instructions} change={instructions => update({ instructions })} rows={3} />
        <Field label={step.kind === "Recall" ? "Check your answer" : "Expandable study notes (optional)"}
          value={step.details} change={details => update({ details })} rows={4} />
        {step.links.map(path => {
          const item = resources.find(resource => resource.path === path);
          return (
            <div key={path} className="flex items-center justify-between gap-3 text-sm">
              <span>{item?.label || path}{!item?.unlocked && " (unavailable)"}</span>
              <button type="button" className={button} onClick={() => update({ links: step.links.filter(link => link !== path) })}>
                Remove link
              </button>
            </div>
          );
        })}
        {options.length > 0 && (
          <label className="block text-sm font-semibold">Link chapter material
            <select className={input} value="" onChange={e => {
              if (e.target.value) update({ links: [...step.links, e.target.value] });
            }}>
              <option value="">Select notes or a question</option>
              {options.filter(item => !step.links.includes(item.path)).map(item => (
                <option key={item.path} value={item.path} disabled={!item.unlocked}>
                  {item.path.split("/")[3].toUpperCase()} · {item.label}{item.unlocked ? "" : " (locked)"}
                </option>
              ))}
            </select>
          </label>
        )}
      </>}
    </div>
  );
}

function DayEditor({ day, resources, update }: {
  day: Day; resources: Resource[]; update: (patch: Partial<Day>) => void;
}) {
  function move(index: number, direction: number) {
    const steps = [...day.steps];
    const [item] = steps.splice(index, 1);
    steps.splice(index + direction, 0, item);
    update({ steps });
  }
  return (
    <div className="mt-4 space-y-4">
      <Field label="Day title" value={day.title} change={title => update({ title })} />
      <Field label="Day summary" value={day.description} change={description => update({ description })} />
      <Field label="Goal" value={day.goal} change={goal => update({ goal })} rows={2} />
      {day.steps.map((step, index) => (
        <details key={step.id} className="rounded-xl border border-border p-4">
          <summary className="cursor-pointer text-sm font-semibold">{step.time} · {step.kind} · {step.title || "New step"}</summary>
          <StepEditor step={step} resources={resources} update={patch => update({
            steps: day.steps.map(item => item.id === step.id ? { ...item, ...patch } : item),
          })} />
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className={button} disabled={!index} onClick={() => move(index, -1)}><ArrowUp size={15} /> Move up</button>
            <button type="button" className={button} disabled={index === day.steps.length - 1} onClick={() => move(index, 1)}><ArrowDown size={15} /> Move down</button>
            <button type="button" className={button + " ml-auto text-red-700"} onClick={() => {
              if (window.confirm("Remove this step?")) update({ steps: day.steps.filter(item => item.id !== step.id) });
            }}><Trash2 size={15} /> Remove step</button>
          </div>
        </details>
      ))}
      <button type="button" className={button} onClick={() => update({ steps: [...day.steps, newStep()] })}>
        <Plus size={16} /> Add step
      </button>
    </div>
  );
}

export function PlannerEditor({ onDirtyChange }: { onDirtyChange: (dirty: boolean) => void }) {
  const [plan, setPlan] = useState<Plan>();
  const [resources, setResources] = useState<Resource[]>([]);
  const [revision, setRevision] = useState(0);
  const [published, setPublished] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/admin/planner", { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error();
      const data = await response.json();
      setResources(data.resources);
      setPlan(data.planner?.draft ?? starterPlan);
      setRevision(data.planner?.revision ?? 0);
      setPublished(data.planner?.publishedRevision ?? 0);
    }).catch(() => {
      if (!controller.signal.aborted) setError("Could not load the planner. Refresh to try again.");
    });
    return () => controller.abort();
  }, []);

  if (!plan) return <p role="status">{error || "Loading planner…"}</p>;
  const draft = plan;
  function change(patch: Partial<Plan>) {
    setPlan({ ...draft, ...patch });
    setDirty(true);
    onDirtyChange(true);
    setError("");
  }
  async function importFile(file: File) {
    setSaving(true);
    try {
      if (file.size > 1024 * 1024) throw new Error("Choose a JSON file up to 1 MB.");
      const next = planSchema.parse(JSON.parse((await file.text()).replace(/^\uFEFF/, "")));
      if (window.confirm("Replace the current editor contents with " + file.name + "?")) change(next);
    } catch (error) {
      setError(error instanceof SyntaxError ? "Choose a valid planner JSON file." : String(error));
    } finally {
      setSaving(false);
    }
  }
  function download() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" }));
    link.download = "study-planner.json";
    link.click();
    URL.revokeObjectURL(link.href);
  }
  async function save(publish: boolean) {
    if (publish && !window.confirm("Publish this plan to students now?")) return;
    setError("");
    setSaving(true);
    try {
      const checked = planSchema.safeParse(draft);
      if (!checked.success) {
        const issue = checked.error.issues[0];
        throw new Error(issue.path.join(".") + " " + issue.message);
      }
      const response = await fetch("/api/admin/planner", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft: checked.data, revision, publish }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setRevision(data.revision);
      if (publish) setPublished(data.revision);
      setDirty(false);
      onDirtyChange(false);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not save the plan.");
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="space-y-5">
      <div className={panel}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Study break planner</h2>
            <p className="text-sm text-muted-foreground">
              {dirty ? "Unsaved changes" : !revision ? "Starter draft" : revision === published ? "Published" : "Draft saved"}
              {published > 0 && (dirty || revision !== published) && " · Students see the last published plan"}
            </p>
          </div>
          <button type="button" className={button} onClick={() => setPreview(!preview)}>{preview ? "Back to editor" : "Preview plan"}</button>
        </div>
        {!revision && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Review the starter plan before publishing. Day 3 is a suggested schedule. Check the recall answers and objectives against your teaching materials.
        </p>}
        {error && <p role="alert" className="whitespace-pre-wrap text-sm text-red-700">{error}</p>}
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className={button} disabled={saving} onClick={download}>Download JSON</button>
          <label className={button}>Upload JSON
            <input type="file" className="sr-only" accept="application/json,.json" disabled={saving} onChange={e => {
              const file = e.target.files?.[0];
              if (file) void importFile(file);
              e.target.value = "";
            }} />
          </label>
          <button type="button" className={button + " sm:ml-auto"} disabled={saving} onClick={() => save(false)}>Save draft</button>
          <button type="button" className={button + " bg-primary text-white hover:bg-primary-hover"} disabled={saving} onClick={() => save(true)}>Publish plan</button>
        </div>
      </div>
      {preview ? <StudyPlanner plan={draft} resources={resources} preview /> : (
        <fieldset disabled={saving} className="min-w-0 space-y-4">
          <div className={panel}>
            <Field label="Plan title" value={draft.title} change={title => change({ title })} />
            <Field label="Overview" value={draft.description} change={description => change({ description })} rows={2} />
            <Field label="How to use this plan (one instruction per line)" value={draft.guidance} change={guidance => change({ guidance })} rows={4} />
          </div>
          {draft.days.map((day, index) => (
            <details key={index} className={panel}>
              <summary className="cursor-pointer font-bold">Day {index + 1} · {day.title || "New day"}</summary>
              <DayEditor day={day} resources={resources} update={patch => change({
                days: draft.days.map((item, i) => i === index ? { ...item, ...patch } : item),
              })} />
              <button type="button" className={button + " text-red-700"} onClick={() => {
                if (window.confirm("Remove this day and its steps?")) change({ days: draft.days.filter((_, i) => i !== index) });
              }}>Remove day</button>
            </details>
          ))}
          <button type="button" className={button} onClick={() => change({
            days: [...draft.days, { title: "", description: "", goal: "", steps: [newStep()] }],
          })}><Plus size={16} /> Add day</button>
        </fieldset>
      )}
    </div>
  );
}
