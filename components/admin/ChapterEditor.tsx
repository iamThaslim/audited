"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ExternalLink, X } from "lucide-react";
import { importBank, type ChapterBank } from "@/lib/question-bank";
import { QuestionEditor } from "./QuestionEditor";

export interface ChapterRow {
  _id: string;
  number: number;
  slug: string;
  title: string;
  description: string;
  syllabusCode: string;
  isUnlocked: boolean;
  hasNotes: boolean;
  notesName?: string;
  hasSectionA: boolean;
  hasSectionB: boolean;
  revision: number;
}

const field = "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm font-normal";
const action = "inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-semibold cursor-pointer disabled:opacity-50";

export function ChapterEditor({ chapter, onClose, onSave }: {
  chapter?: ChapterRow;
  onClose: () => void;
  onSave: () => Promise<void>;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [bank, setBank] = useState<ChapterBank | null>(chapter ? null : { secA: [], B: [] });
  const [number, setNumber] = useState(chapter?.number ?? 0);
  const [dirty, setDirty] = useState(false);
  const [bankChanged, setBankChanged] = useState(false);
  const [importedFile, setImportedFile] = useState("");
  const [importing, setImporting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const slug = "ch" + number;

  useEffect(() => {
    dialog.current?.showModal();
    if (!chapter) return;
    const controller = new AbortController();
    fetch("/api/admin/chapters?id=" + chapter._id, { signal: controller.signal })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        if (data.revision !== chapter.revision) throw new Error("This chapter changed. Refresh the dashboard.");
        setBank(data.bank);
      })
      .catch(error => {
        if (!controller.signal.aborted) setError(error.message);
      });
    return () => controller.abort();
  }, [chapter]);

  function close() {
    if (saving) return;
    if (dirty && !window.confirm("Discard unsaved chapter changes?")) return;
    onClose();
  }

  function changeBank(next: ChapterBank) {
    setBank(next);
    setBankChanged(true);
    setDirty(true);
    setError("");
  }

  async function importFile(file: File) {
    if (!bank) return;
    setImporting(true);
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error("Choose a JSON file up to 2 MB.");
      const data = JSON.parse((await file.text()).replace(/^\uFEFF/, ""));
      const next = importBank(data, slug, bank);
      if ((bank.secA.length || bank.B.length) &&
          !window.confirm("Replace the sections included in this file? You can review them before saving.")) return;
      changeBank(next);
      setImportedFile(file.name);
    } catch (error) {
      setError(error instanceof SyntaxError
        ? "Choose the original question bank JSON file. The practice PDF and slides are separate materials."
        : error instanceof Error ? error.message : "Could not read the question bank.");
    } finally {
      setImporting(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || importing || !bank) return;
    if (chapter?.isUnlocked && !window.confirm("Students can see these changes immediately. Save now?")) return;
    const form = new FormData(event.currentTarget);
    if (chapter) {
      form.set("id", chapter._id);
      form.set("revision", String(chapter.revision));
    }
    if (bankChanged) form.set("bank", JSON.stringify(bank));
    setSaving(true);
    setError("");
    try {
      const response = await fetch("/api/admin/chapters", { method: "POST", body: form });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      await onSave();
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not save the chapter.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog ref={dialog} onCancel={event => { event.preventDefault(); close(); }}
      aria-labelledby="chapter-editor-title"
      className="m-auto max-h-[92dvh] w-[min(94vw,58rem)] overflow-hidden rounded-2xl bg-surface text-foreground shadow-xl backdrop:bg-slate-950/45">
      <form onSubmit={save} onChange={() => setDirty(true)}
        className="grid max-h-[92dvh] grid-rows-[auto_minmax(0,1fr)_auto]">
        <header className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-5 sm:py-4">
          <div>
            <h2 id="chapter-editor-title" className="text-lg font-bold">
              {chapter ? "Manage chapter " + chapter.number : "Add chapter"}
            </h2>
            <p className="text-xs text-muted-foreground">
              {chapter?.isUnlocked ? "Visible to students" : "Locked for students"}
            </p>
          </div>
          <button type="button" aria-label="Close" disabled={saving} onClick={close} className="cursor-pointer p-2"><X /></button>
        </header>
        <div className="min-h-0 min-w-0 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5">
          <fieldset disabled={saving || importing} className="min-w-0 space-y-6">
            <div className="grid gap-4 text-sm font-semibold sm:grid-cols-3">
              <label>Chapter number
                <input className={field} type="number" name="number" required min="1" max="999"
                  readOnly={Boolean(chapter)} value={number || ""}
                  onChange={event => setNumber(Number(event.target.value))} />
              </label>
              <label className="sm:col-span-2">Chapter title
                <input className={field} name="title" required maxLength={200} defaultValue={chapter?.title} />
              </label>
              <label>Syllabus
                <input className={field} name="syllabusCode" required maxLength={100}
                  placeholder="Syllabus C1 to C4" defaultValue={chapter?.syllabusCode} />
              </label>
              <label className="sm:col-span-2">Description
                <textarea className={field} name="description" rows={2} maxLength={1000} defaultValue={chapter?.description} />
              </label>
            </div>
            <section className="space-y-2 border-t border-border pt-4">
              <h3 className="font-bold">Notes</h3>
              <p className="text-sm text-muted-foreground">
                {chapter?.hasNotes ? chapter.notesName || "Bundled chapter notes" : "No notes uploaded"}
              </p>
              <label className="block text-sm font-semibold">
                {chapter?.hasNotes ? "Replace PDF" : "Upload PDF"} · Up to 10 MB
                <input type="file" name="notes" accept=".pdf,application/pdf" className={field} />
              </label>
            </section>
            <section className="space-y-3 border-t border-border pt-4">
              <h3 className="font-bold">Practice questions</h3>
              {bank ? <>
                <label className="block text-sm font-semibold">
                  Import question bank (JSON)
                  <input type="file" disabled={!number} accept=".json,application/json" className={field}
                    onChange={event => {
                      const file = event.target.files?.[0];
                      if (file) void importFile(file);
                      event.target.value = "";
                    }} />
                </label>
                <p className="text-xs text-muted-foreground">
                  {number ? `Choose the question_bank_chapter${number}.json file (up to 2 MB). It fills in the cases, questions and answers below. Select Save chapter to finish.` : "Enter a chapter number to import its questions."}
                </p>
                {importedFile && (
                  <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 break-words">
                    Loaded {importedFile}. Section A has {bank.secA.length} {bank.secA.length === 1 ? "case" : "cases"} and Section B has {bank.B.length} {bank.B.length === 1 ? "question" : "questions"}. Save chapter to apply these changes.
                  </p>
                )}
                <QuestionEditor bank={bank} onChange={changeBank} />
              </> : !error && <p role="status">Loading questions…</p>}
            </section>
          </fieldset>
        </div>
        <footer className="space-y-2 border-t border-border bg-surface px-4 py-3 sm:px-5 sm:py-4">
          {importing && <p role="status">Reading questions…</p>}
          {error && <p role="alert" className="max-h-24 overflow-auto whitespace-pre-wrap text-sm text-red-700">{error}</p>}
          <div className="flex flex-wrap items-center justify-end gap-3">
            {chapter && <a className="mr-auto inline-flex h-10 items-center gap-1 text-sm font-semibold text-primary max-sm:w-full"
              href={"/portal/tutor/" + chapter.slug} target="_blank" rel="noopener noreferrer">
              Preview saved chapter <ExternalLink size={15} />
            </a>}
            <button type="button" onClick={close} disabled={saving} className={action + " border border-border hover:bg-theme-muted"}>Cancel</button>
            <button type="submit" disabled={saving || importing || !bank}
              className={action + " bg-primary text-white hover:bg-primary-hover"}>
              {saving ? "Saving…" : "Save chapter"}
            </button>
          </div>
        </footer>
      </form>
    </dialog>
  );
}
