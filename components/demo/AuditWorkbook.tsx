"use client";

import { useState } from "react";
import { auditSheets } from "@/data/audit-case";
import { cellKey, type AuditCell, type CellValue } from "@/lib/audit-calculations";
import { fieldClass, panelClass } from "./PortalUi";

const numberFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 4 });
const percentFormat = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 2 });
const dateFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" });

function display(value: CellValue, cell: AuditCell) {
  if (value === null) return "—";
  if (typeof value !== "number") return String(value);
  if (cell.format === "date") return dateFormat.format((value - 25_569) * 86_400_000);
  return (cell.format === "percent" ? percentFormat : numberFormat).format(value);
}

const sheetTitles: Record<string, string> = {
  Index: "Case guide",
  TB: "Trial balance",
  "Lead FS": "Draft financial statements",
  MAT: "Materiality",
  PAR: "Preliminary analytical review",
  "C Cash": "Cash and bank balances",
  "D AR": "Trade receivables",
  "E Inv": "Inventories",
  "F PPE": "Property, plant and equipment",
  "AA AP": "Trade payables",
  "BB Accruals": "Accruals and other payables",
  "CC NCL": "Non-current liabilities",
  "EE Equity": "Equity",
  "R Revenue": "Revenue",
  "S COS": "Cost of sales",
  "T G&A": "General and administrative expenses",
  SAP: "Substantive analytical procedures",
  SUM: "Summary of misstatements",
};

export function AuditWorkbook({ answers, calculations, onAnswer, focusSheet, issues = [] }: {
  answers: Record<string, string>;
  calculations: Record<string, CellValue>;
  onAnswer?: (key: string, value: string) => void;
  focusSheet?: { name: string };
  issues?: readonly string[];
}) {
  const [chosen, setChosen] = useState("Index");
  const [previousFocus, setPreviousFocus] = useState(focusSheet);
  if (focusSheet !== previousFocus) {
    setPreviousFocus(focusSheet);
    if (focusSheet) setChosen(focusSheet.name);
  }

  const sheet = auditSheets.find(item => item.name === chosen) ?? auditSheets[0];
  const columns = Math.max(...sheet.rows.flatMap(row => row.cells.map(cell => cell.col + (cell.span ?? 1) - 1)));
  const inputs = sheet.rows.flatMap(row => row.cells.filter(cell => cell.input && !cell.optional));
  const answered = inputs.filter(cell => answers[cellKey(sheet.name, cell.ref)]?.trim()).length;
  const position = auditSheets.indexOf(sheet);
  const label = sheetTitles[sheet.name] ?? sheet.name;

  return (
    <section className={`grid min-w-0 gap-4 ${panelClass}`}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <label className="grid min-w-0 max-w-full gap-1 text-sm font-medium">
          Working paper
          <select aria-label="Working paper" value={chosen} onChange={event => setChosen(event.target.value)} className={fieldClass}>
            {auditSheets.map(item => <option key={item.name} value={item.name}>{item.name} — {sheetTitles[item.name]}</option>)}
          </select>
        </label>
        <div className="flex gap-2">
          <button type="button" disabled={position === 0} onClick={() => setChosen(auditSheets[position - 1].name)} className={`${fieldClass} disabled:opacity-40`}>Previous</button>
          <button type="button" disabled={position >= auditSheets.length - 1} onClick={() => setChosen(auditSheets[position + 1].name)} className={`${fieldClass} disabled:opacity-40`}>Next</button>
        </div>
      </div>
      <div>
        <h2 className="text-lg font-semibold">{label}</h2>
        <p className="text-sm text-muted-foreground">
          Section {position + 1} of {auditSheets.length} · {inputs.length ? `${answered} of ${inputs.length} required entries completed` : "Read-only reference"}
        </p>
      </div>
      <div role="region" aria-label={`${label} worksheet`} tabIndex={0} className="overflow-auto rounded-lg border border-border focus-visible:outline-2 focus-visible:outline-primary">
        <table className="w-full border-collapse text-left text-sm">
          <tbody>
            {sheet.rows.map(({ row, cells }) => {
              if (cells.length === 1 && !cells[0].input && !cells[0].formula && typeof cells[0].value === "string") {
                const cell = cells[0];
                return (
                  <tr key={row}>
                    <th scope="row" colSpan={columns} className={`whitespace-pre-line border-b border-border px-3 py-2 text-left ${cell.heading ? "bg-surface-muted font-semibold" : "font-normal text-muted-foreground"}`}>
                      {cell.value}
                    </th>
                  </tr>
                );
              }
              let nextColumn = 1;
              return (
                <tr key={row}>
                  {cells.map(cell => {
                    const gap = cell.col - nextColumn;
                    const span = cell.span ?? 1;
                    nextColumn = cell.col + span;
                    const key = cellKey(sheet.name, cell.ref);
                    const value = cell.formula ? calculations[key] ?? null : cell.value ?? null;
                    const rowLabel = cells.find(item => typeof item.value === "string" && !item.heading)?.value;
                    const inputLabel = `${label}, ${cell.ref}${rowLabel ? `, ${rowLabel}` : ""}${cell.optional ? ", optional" : ""}`;
                    return (
                      <WorksheetCell key={key} gap={gap} span={span} cell={cell} value={value} inputLabel={inputLabel}
                        answer={answers[key] ?? ""} issue={issues.includes(key)}
                        onChange={onAnswer && ((value) => onAnswer(key, value))} />
                    );
                  })}
                  {nextColumn <= columns && <td aria-hidden="true" colSpan={columns - nextColumn + 1} className="border-b border-border" />}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function WorksheetCell({ gap, span, cell, value, inputLabel, answer, issue, onChange }: {
  gap: number;
  span: number;
  cell: AuditCell;
  value: CellValue;
  inputLabel: string;
  answer: string;
  issue: boolean;
  onChange?: (value: string) => void;
}) {
  const content = cell.input && onChange
    ? cell.input === "text"
      ? <textarea aria-label={inputLabel} rows={2} maxLength={3000} value={answer} onChange={event => onChange(event.target.value)} className={`w-full min-w-32 ${fieldClass}`} />
      : <input aria-label={inputLabel} type={cell.input === "date" ? "date" : "number"} step={cell.input === "date" ? undefined : "any"} value={answer} onChange={event => onChange(event.target.value)}
          className={`w-full min-w-28 ${fieldClass}`} placeholder={cell.input === "percent" ? "%" : undefined} />
    : cell.input ? (answer || "—") : issue ? "Check inputs" : display(value, cell);
  const classes = `border-b border-border px-3 py-2 align-top whitespace-pre-line ${cell.input ? "bg-amber-50" : cell.formula ? "bg-primary-10 tabular-nums" : cell.heading ? "bg-surface-muted font-semibold" : ""}`;
  return (
    <>
      {gap > 0 && <td aria-hidden="true" colSpan={gap} className="border-b border-border" />}
      {cell.heading ? <th scope="row" colSpan={span} className={classes}>{content}</th> : <td colSpan={span} className={classes}>{content}</td>}
    </>
  );
}
