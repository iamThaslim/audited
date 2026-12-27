import { useLayoutEffect, useRef } from "react";
import type { ChapterBank } from "@/lib/question-bank";
import type { SecAQuestion, SecBPart, ScenarioBlock } from "@/types/lms";

const input = "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal";
const add = "inline-flex min-h-9 shrink-0 cursor-pointer items-center rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary-10";
const remove = "inline-flex min-h-9 cursor-pointer items-center rounded-lg px-3 text-xs font-semibold text-red-700 hover:bg-red-50";
const panel = "space-y-3 rounded-xl border border-border p-4 text-sm";
const lines = (value: string) => value.split("\n");
const replace = <T,>(items: T[], index: number, item: T) => items.map((old, i) => i === index ? item : old);

function Field({ label, value, onChange, rows }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      {rows ? <textarea className={input} rows={rows} value={value} onChange={event => onChange(event.target.value)} />
        : <input className={input} value={value} onChange={event => onChange(event.target.value)} />}
    </label>
  );
}

function blankQuestion(type: SecAQuestion["type"], q = "", w = ""): SecAQuestion {
  if (type === "mcq") return { type, q, w, opts: ["", ""], ans: 0 };
  if (type === "multi") return { type, q, w, opts: ["", ""], ans: [0] };
  if (type === "tbl") return { type, q, w, cols: ["True", "False"], rows: [""], ans: [0] };
  return { type, q, w, fields: [["", ["", ""]]], ans: [0] };
}

function AnswerChoice({ options, selected, onChange }: {
  options: string[];
  selected: number;
  onChange: (index: number) => void;
}) {
  return (
    <label className="block text-sm font-medium">Correct answer
      <select className={input} value={selected} onChange={event => onChange(Number(event.target.value))}>
        {options.map((option, index) => <option key={index} value={index}>{option || "Option " + (index + 1)}</option>)}
      </select>
    </label>
  );
}

function ObjectiveEditor({ question, onChange }: { question: SecAQuestion; onChange: (value: SecAQuestion) => void }) {
  const item = question;
  return (
    <div className="space-y-3">
      <label className="block font-medium">Question type
        <select className={input} value={item.type} onChange={event =>
          onChange(blankQuestion(event.target.value as SecAQuestion["type"], item.q, item.w))}>
          <option value="mcq">Single answer</option>
          <option value="multi">Multiple answers</option>
          <option value="tbl">Table</option>
          <option value="sel">Dropdowns</option>
        </select>
      </label>
      <Field label="Question" rows={2} value={item.q} onChange={q => onChange({ ...item, q })} />
      {"opts" in item && <Field label="Options (one per line)" rows={4} value={item.opts.join("\n")}
        onChange={value => {
          const opts = lines(value);
          if (item.type === "mcq") onChange({ ...item, opts, ans: item.ans < opts.length ? item.ans : 0 });
          else onChange({ ...item, opts, ans: item.ans.filter(index => index < opts.length) });
        }} />}
      {item.type === "mcq" && <AnswerChoice options={item.opts} selected={item.ans} onChange={ans => onChange({ ...item, ans })} />}
      {item.type === "multi" && <div className="space-y-1">
        <p className="font-medium">Correct answers</p>
        {item.opts.map((option, index) => <label key={index} className="flex gap-2">
          <input type="checkbox" checked={item.ans.includes(index)} onChange={event => onChange({
            ...item, ans: event.target.checked ? [...item.ans, index] : item.ans.filter(value => value !== index),
          })} /> {option || "Option " + (index + 1)}
        </label>)}
      </div>}
      {item.type === "tbl" && <>
        <Field label="Columns (one per line)" rows={2} value={item.cols.join("\n")} onChange={value => {
          const cols = lines(value);
          onChange({ ...item, cols, ans: item.ans.map(index => index < cols.length ? index : 0) });
        }} />
        <Field label="Rows (one per line)" rows={3} value={item.rows.join("\n")} onChange={value => {
          const rows = lines(value);
          onChange({ ...item, rows, ans: rows.map((_, index) => item.ans[index] ?? 0) });
        }} />
        {item.rows.map((row, index) => <div key={index} className="grid items-center gap-2 sm:grid-cols-2">
          <span>{row}</span>
          <AnswerChoice options={item.cols} selected={item.ans[index]}
            onChange={value => onChange({ ...item, ans: replace(item.ans, index, value) })} />
        </div>)}
      </>}
      {item.type === "sel" && <>
        {item.fields.map(([label, options], index) => <div key={index} className={panel}>
          <Field label="Dropdown label" value={label} onChange={value =>
            onChange({ ...item, fields: replace(item.fields, index, [value, options]) })} />
          <Field label="Options (one per line)" rows={3} value={options.join("\n")} onChange={value => {
            const choices = lines(value);
            onChange({ ...item, fields: replace(item.fields, index, [label, choices]),
              ans: replace(item.ans, index, item.ans[index] < choices.length ? item.ans[index] : 0) });
          }} />
          <AnswerChoice options={options} selected={item.ans[index]}
            onChange={value => onChange({ ...item, ans: replace(item.ans, index, value) })} />
          <button className={remove} type="button" onClick={() => onChange({ ...item,
            fields: item.fields.filter((_, i) => i !== index), ans: item.ans.filter((_, i) => i !== index),
          })}>Remove dropdown</button>
        </div>)}
        <button className={add} type="button" onClick={() => onChange({
          ...item, fields: [...item.fields, ["", ["", ""]]], ans: [...item.ans, 0],
        })}>Add dropdown</button>
      </>}
      <Field label="Answer explanation" rows={3} value={item.w} onChange={w => onChange({ ...item, w })} />
    </div>
  );
}

function ScenarioEditor({ blocks, onChange }: { blocks: ScenarioBlock[]; onChange: (value: ScenarioBlock[]) => void }) {
  return (
    <div className="space-y-2">
      {blocks.map((block, index) => {
        const update = (value: ScenarioBlock) => onChange(replace(blocks, index, value));
        if ("h" in block) return <Field key={index} label="Heading" value={block.h} onChange={h => update({ h })} />;
        if ("p" in block) return <Field key={index} label="Scenario" rows={4} value={block.p} onChange={p => update({ p })} />;
        if ("table" in block) return <Field key={index} label="Table (separate columns with |)" rows={4}
          value={block.table.map(row => row.join(" | ")).join("\n")}
          onChange={value => update({ table: lines(value).map(row => row.split("|")) })} />;
        const list = "ul" in block ? block.ul : block.ol;
        return <Field key={index} label="List (one item per line)" rows={3} value={list.join("\n")}
          onChange={value => update("ul" in block ? { ul: lines(value) } : { ol: lines(value) })} />;
      })}
    </div>
  );
}

function blankPart(): SecBPart {
  return { req: "", marks: 10, tpl: null, model: [{ h: "", t: "", m: 1 }] };
}

function WrittenPart({ part, onChange }: { part: SecBPart; onChange: (value: SecBPart) => void }) {
  return (
    <div className="space-y-3">
      <Field label="Requirement" rows={2} value={part.req} onChange={req => onChange({ ...part, req })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Note (optional)" value={part.note ?? ""} onChange={note => onChange({ ...part, note })} />
        <label>Marks
          <input type="number" className={input} min="1" value={part.marks}
            onChange={event => onChange({ ...part, marks: Number(event.target.value) })} />
        </label>
      </div>
      <label className="flex gap-2">
        <input type="checkbox" checked={Boolean(part.tpl)} onChange={event =>
          onChange({ ...part, tpl: event.target.checked ? { cols: ["", ""], rows: 4 } : null })} />
        Use a table for the student’s answer
      </label>
      {part.tpl && <>
        <Field label="Column headers (one per line)" rows={2} value={part.tpl.cols.join("\n")}
          onChange={value => onChange({ ...part, tpl: { cols: lines(value), rows: part.tpl!.rows } })} />
        <label>Rows
          <input className={input} type="number" min="1" max="100" value={part.tpl.rows}
            onChange={event => onChange({ ...part, tpl: { cols: part.tpl!.cols, rows: Number(event.target.value) } })} />
        </label>
      </>}
      <h4 className="font-semibold">Model answer</h4>
      {part.model.map((point, index) => (
        <div key={index} className="space-y-2 border-l-2 border-border pl-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Heading" value={point.h} onChange={h =>
              onChange({ ...part, model: replace(part.model, index, { ...point, h }) })} />
            <label>Marks for this point
              <input type="number" step="any" min="0" className={input} value={point.m}
                onChange={event => onChange({ ...part, model: replace(part.model, index, { ...point, m: Number(event.target.value) }) })} />
            </label>
          </div>
          <Field label="Answer" rows={2} value={point.t} onChange={t =>
            onChange({ ...part, model: replace(part.model, index, { ...point, t }) })} />
          {part.model.length > 1 && <button type="button" className={remove} onClick={() =>
            onChange({ ...part, model: part.model.filter((_, i) => i !== index) })}>Remove point</button>}
        </div>
      ))}
      <button type="button" className={add} onClick={() =>
        onChange({ ...part, model: [...part.model, { h: "", t: "", m: 1 }] })}>Add model answer point</button>
    </div>
  );
}

export function QuestionEditor({ bank, onChange }: { bank: ChapterBank; onChange: (next: ChapterBank) => void }) {
  const editor = useRef<HTMLDivElement>(null);
  const pendingEntry = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (!pendingEntry.current) return;
    const entry = editor.current?.querySelector<HTMLDetailsElement>(
      `[data-entry-id="${pendingEntry.current}"]`
    );
    pendingEntry.current = null;
    if (!entry) return;
    entry.open = true;
    entry.querySelector("input")?.focus({ preventScroll: true });
    entry.scrollIntoView({ block: "start", behavior: "instant" });
  }, [bank]);

  function addEntry(section: "A" | "B") {
    const id = crypto.randomUUID();
    pendingEntry.current = id;
    if (section === "A") {
      const qs = Array.from({ length: 5 }, () => blankQuestion("mcq"));
      onChange({ ...bank, secA: [...bank.secA, { id, name: "", sc: [{ p: "" }], qs }] });
    } else {
      onChange({ ...bank, B: [...bank.B, { id, title: "", scenario: "", parts: [blankPart()] }] });
    }
  }

  return (
    <div ref={editor} className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-semibold">Section A · {bank.secA.length} {bank.secA.length === 1 ? "case" : "cases"}</h4>
        <button type="button" className={add} onClick={() => addEntry("A")}>Add case</button>
      </div>
      {bank.secA.map((item, index) => {
        const update = (values: Partial<typeof item>) => onChange({ ...bank, secA: replace(bank.secA, index, { ...item, ...values }) });
        return (
          <details key={item.id} data-entry-id={item.id} className={panel + " scroll-mt-4"}>
            <summary className="cursor-pointer font-semibold">{index + 1}. {item.name || "New case"}</summary>
            <Field label="Case name" value={item.name} onChange={name => update({ name })} />
            <ScenarioEditor blocks={item.sc} onChange={sc => update({ sc })} />
            {item.qs.map((question, i) => (
              <details key={i} className={panel}>
                <summary className="cursor-pointer font-semibold">Question {i + 1} · {question.q || "New question"}</summary>
                <ObjectiveEditor question={question} onChange={value => update({ qs: replace(item.qs, i, value) })} />
              </details>
            ))}
            <button className={remove} type="button" onClick={() => {
              if (window.confirm("Remove this case?")) onChange({ ...bank, secA: bank.secA.filter((_, i) => i !== index) });
            }}>Remove case</button>
          </details>
        );
      })}
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-semibold">Section B · {bank.B.length} {bank.B.length === 1 ? "question" : "questions"}</h4>
        <button type="button" className={add} onClick={() => addEntry("B")}>Add question</button>
      </div>
      {bank.B.map((item, index) => {
        const update = (values: Partial<typeof item>) => onChange({ ...bank, B: replace(bank.B, index, { ...item, ...values }) });
        const marks = item.parts.reduce((sum, part) => sum + part.marks, 0);
        return (
          <details key={item.id} data-entry-id={item.id} className={panel + " scroll-mt-4"}>
            <summary className="cursor-pointer font-semibold">{index + 1}. {item.title || "New question"} · {marks} marks</summary>
            <Field label="Title" value={item.title} onChange={title => update({ title })} />
            <Field label="Scenario" rows={5} value={item.scenario} onChange={scenario => update({ scenario })} />
            {item.parts.map((part, i) => <details key={i} className={panel}>
              <summary className="cursor-pointer font-semibold">Part {i + 1} · {part.marks} marks</summary>
              <WrittenPart part={part} onChange={value => update({ parts: replace(item.parts, i, value) })} />
              {item.parts.length > 1 && <button type="button" className={remove} onClick={() =>
                update({ parts: item.parts.filter((_, position) => position !== i) })}>Remove part</button>}
            </details>)}
            <div className="flex items-center justify-between gap-2">
              <button className={add} type="button" onClick={() => update({ parts: [...item.parts, blankPart()] })}>Add part</button>
              <button className={remove} type="button" onClick={() => {
                if (window.confirm("Remove this question?")) onChange({ ...bank, B: bank.B.filter((_, i) => i !== index) });
              }}>Remove question</button>
            </div>
          </details>
        );
      })}
    </div>
  );
}
