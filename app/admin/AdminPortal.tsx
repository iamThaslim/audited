"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BookOpen, ClipboardList, LayoutDashboard, LogOut, Users } from "lucide-react";
import { AuditWorkbook } from "@/components/demo/AuditWorkbook";
import { fieldClass, linkClass, panelClass, PortalHeading } from "@/components/demo/PortalUi";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { auditStatus, materialStatus, names, openDocument, resetDemoPortal, saveDocument, updatePortal, usePortal, type Student } from "@/lib/demo-portal";
import { cn } from "@/lib/utils";

const views = [
  { title: "Overview", icon: LayoutDashboard },
  { title: "Students", icon: Users },
  { title: "AA Paper", icon: BookOpen },
  { title: "Submissions", icon: ClipboardList },
] as const;
type View = typeof views[number]["title"];

function youtubeLink(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return;
    const host = url.hostname.toLowerCase();
    const id = host === "youtu.be" ? url.pathname.slice(1)
      : ["youtube.com", "www.youtube.com", "m.youtube.com"].includes(host)
        ? url.searchParams.get("v") ?? /^\/(?:shorts|embed)\/([^/]+)$/.exec(url.pathname)?.[1]
        : undefined;
    if (id && /^[\w-]{11}$/.test(id)) return `https://www.youtube.com/watch?v=${id}`;
  } catch {
    return;
  }
}

function MaterialsAdmin() {
  const { materials } = usePortal();
  const [type, setType] = useState<"video" | "document">("video");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const title = String(fields.get("title") ?? "").trim();
    if (!title) { setMessage("Enter a material title."); return; }
    const id = crypto.randomUUID();
    setSaving(true);
    try {
      if (type === "video") {
        const href = youtubeLink(String(fields.get("url")));
        if (!href) { setMessage("Enter a valid HTTPS YouTube video link."); return; }
        updatePortal(state => state.materials.push({ id, title, type, href }));
      } else {
        const file = fields.get("file");
        if (!(file instanceof File) || !file.size || !/\.(pdf|docx|xlsx)$/i.test(file.name) || file.size > 10 * 1024 * 1024) {
          setMessage("Choose a PDF, DOCX, or XLSX document up to 10 MB.");
          return;
        }
        await saveDocument(id, file);
        updatePortal(state => state.materials.push({ id, title, type, filename: file.name }));
      }
      form.reset();
      setMessage("Material added to AA.");
    } catch {
      setMessage("The browser could not save this document. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6">
      <PortalHeading title="AA Paper">Audit &amp; Assurance · Add study materials for assigned students.</PortalHeading>
      <form onSubmit={save} className={`grid gap-4 ${panelClass}`}>
        <h2 className="text-lg font-semibold">Add study material</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">Title<input name="title" required maxLength={120} className={fieldClass} /></label>
          <label className="grid gap-1 text-sm font-medium">Type
            <select value={type} onChange={event => setType(event.target.value === "document" ? "document" : "video")} className={fieldClass}>
              <option value="video">YouTube video</option><option value="document">Document upload</option>
            </select>
          </label>
        </div>
        {type === "video"
          ? <label className="grid gap-1 text-sm font-medium">YouTube link<input name="url" required type="url" className={fieldClass} /></label>
          : <label className="grid gap-1 text-sm font-medium">Document (PDF, DOCX, XLSX)<input name="file" required type="file" accept=".pdf,.docx,.xlsx" className={fieldClass} /></label>}
        <Button type="submit" disabled={saving} className="w-fit">{saving ? "Saving…" : "Add material"}</Button>
        <p role="status" className="text-sm text-muted-foreground">{message}</p>
      </form>
      <section className={panelClass}>
        <h2 className="mb-3 text-lg font-semibold">Published materials</h2>
        <ul className="divide-y divide-border">
          {materials.map(item => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div><p className="font-medium">{item.title}</p><p className="text-sm capitalize text-muted-foreground">{item.type}</p></div>
              {item.type === "video" && <a href={item.href} target="_blank" rel="noreferrer" className={linkClass}>Open video</a>}
              {item.type === "document" && <button type="button" className={linkClass} onClick={() => openDocument(item.id, item.filename).catch(() => setMessage("This document could not be opened."))}>Download</button>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function StudentsAdmin({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  const { students, activity, materials } = usePortal();
  const [message, setMessage] = useState("");
  const current = students.find(student => student.id === selected);

  function createStudent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const firstName = String(fields.get("firstName")).trim();
    const lastName = String(fields.get("lastName")).trim();
    const email = String(fields.get("email")).trim().toLowerCase();
    if (!firstName || !lastName || !email) { setMessage("Enter the student’s name and email."); return; }
    const id = crypto.randomUUID();
    let duplicate = false;
    updatePortal(state => {
      if (state.students.some(student => student.email.toLowerCase() === email)) { duplicate = true; return; }
      state.students.push({ id, firstName, lastName, email, assigned: fields.get("assigned") === "on" });
    });
    if (duplicate) { setMessage("A student with that email already exists."); return; }
    onSelect(id);
    form.reset();
    setMessage("Demo student created.");
  }

  return (
    <div className="grid gap-6">
      <PortalHeading title="Students">Create demo students, assign AA, and view each student’s progress.</PortalHeading>
      <form onSubmit={createStudent} className={`grid gap-4 ${panelClass}`}>
        <h2 className="text-lg font-semibold">Add a demo student</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">First name<input name="firstName" maxLength={60} required className={fieldClass} /></label>
          <label className="grid gap-1 text-sm font-medium">Last name<input name="lastName" maxLength={60} required className={fieldClass} /></label>
          <label className="grid gap-1 text-sm font-medium sm:col-span-2">Fictional email address<input name="email" type="email" maxLength={200} required className={fieldClass} /></label>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="assigned" defaultChecked className="accent-primary" /> Assign Audit &amp; Assurance (AA)</label>
        <Button type="submit" className="w-fit">Create student</Button>
        <p role="status" className="text-sm text-muted-foreground">{message}</p>
      </form>
      <section className={panelClass}>
        <h2 className="mb-3 text-lg font-semibold">Student list</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted"><tr><th className="p-3">Student</th><th className="p-3">AA access</th><th className="p-3">Audit</th></tr></thead>
            <tbody className="divide-y divide-border">
              {students.map(student => (
                <tr key={student.id}>
                  <td className="p-3"><button type="button" className={linkClass} onClick={() => onSelect(student.id)}>{names(student)}</button></td>
                  <td className="p-3">{student.assigned ? "Assigned" : "Unassigned"}</td>
                  <td className="p-3">{student.assigned ? auditStatus(activity[student.id]?.audit) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {current && (
        <section aria-label="Selected student" className={`grid gap-4 ${panelClass}`}>
          <div><h2 className="text-lg font-semibold">{names(current)}</h2><p className="break-words text-sm text-muted-foreground">{current.email}</p></div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="accent-primary" checked={current.assigned} onChange={event => {
              const assigned = event.target.checked;
              updatePortal(state => { const student = state.students.find(item => item.id === current.id); if (student) student.assigned = assigned; });
            }} /> Assigned to AA
          </label>
          <p className="text-sm">Audit: {auditStatus(activity[current.id]?.audit)}</p>
          {activity[current.id]?.quiz && <p className="text-sm">MCQ result: {activity[current.id].quiz!.score} / {activity[current.id].quiz!.total}</p>}
          <div className="grid gap-2">
            <h3 className="text-sm font-semibold">Study materials</h3>
            {materials.map(item => (
              <p key={item.id} className="flex flex-wrap justify-between gap-1 border-t border-border pt-2 text-sm">
                <span>{item.title}</span>
                <span className="text-muted-foreground">{materialStatus(activity[current.id], item.id)}</span>
              </p>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SubmissionsAdmin() {
  const { students, activity } = usePortal();
  const [selected, setSelected] = useState("");
  const submissions = students.filter(student => activity[student.id]?.audit?.submitted);
  const student = submissions.find(item => item.id === selected);
  const work = student && activity[student.id]?.audit;
  return (
    <div className="grid gap-6">
      <PortalHeading title="Submissions">Review final Al Noor submissions and return feedback to students.</PortalHeading>
      <div className={`grid gap-3 ${panelClass}`}>
        {!submissions.length && <p className="text-sm text-muted-foreground">Final submissions will appear here.</p>}
        {submissions.map(item => (
          <button key={item.id} type="button" aria-pressed={selected === item.id} onClick={() => setSelected(item.id)} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border px-4 py-3 text-left text-sm aria-pressed:bg-primary-10">
            <span className="font-semibold">{names(item)}</span><span>{auditStatus(activity[item.id]?.audit)}</span>
          </button>
        ))}
      </div>
      {student && work?.submitted && (
        <section key={student.id} className="grid gap-5">
          <div className={panelClass}>
            <h2 className="text-lg font-semibold">{names(student)} · Al Noor Audit Lab</h2>
            <p className="text-sm text-muted-foreground">Submitted <time dateTime={work.submitted.at}>{new Date(work.submitted.at).toLocaleString()}</time></p>
          </div>
          <AuditWorkbook answers={work.answers} calculations={work.submitted.calculations} />
          <form className={`grid gap-3 ${panelClass}`} onSubmit={event => {
            event.preventDefault();
            const text = String(new FormData(event.currentTarget).get("feedback")).trim();
            if (!text) return;
            updatePortal(state => {
              const audit = state.activity[student.id]?.audit;
              if (audit?.submitted) audit.feedback = { text, at: new Date().toISOString() };
            });
          }}>
            <label htmlFor="audit-feedback" className="font-semibold">Tutor feedback</label>
            <textarea id="audit-feedback" name="feedback" required maxLength={4000} rows={5} defaultValue={work.feedback?.text ?? ""} className={fieldClass} />
            <Button type="submit" className="w-fit">Save feedback</Button>
            <p role="status" className="text-sm text-muted-foreground">{work.feedback && "Feedback is visible to the student."}</p>
          </form>
        </section>
      )}
    </div>
  );
}

export function AdminPortal() {
  const { students, materials, activity } = usePortal();
  const [view, setView] = useState<View>("Overview");
  const [selected, setSelected] = useState("");
  const [resetNotice, setResetNotice] = useState("");
  function openStudent(student: Student) {
    setSelected(student.id);
    setView("Students");
  }

  const assigned = students.filter(student => student.assigned);
  return (
    <main className="min-h-dvh bg-background">
      <Container className="grid items-start gap-6 py-8 lg:grid-cols-[250px_minmax(0,1fr)] lg:py-14">
        <aside className={`grid gap-5 ${panelClass}`}>
          <div><Link href="/" className="text-xl font-semibold">Audited</Link><p className="text-sm text-muted-foreground">Tutor demo</p></div>
          <nav aria-label="Tutor dashboard" className="grid gap-1">
            {views.map(({ title, icon: Icon }) => (
              <button key={title} type="button" aria-pressed={view === title} onClick={() => setView(title)}
                className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium hover:bg-surface-muted", view === title && "bg-primary-10 text-primary-hover")}>
                <Icon aria-hidden="true" className="size-4" />{title}
              </button>
            ))}
          </nav>
          <div className="grid gap-3 border-t border-border pt-4">
            <Link href="/login" className={linkClass}>Open student demo</Link>
            <Link href="/admin/login" className={`inline-flex items-center gap-2 ${linkClass}`}><LogOut aria-hidden="true" className="size-4" /> Exit tutor demo</Link>
          </div>
        </aside>
        <div className="min-w-0">
          {view === "Students" && <StudentsAdmin selected={selected} onSelect={setSelected} />}
          {view === "AA Paper" && <MaterialsAdmin />}
          {view === "Submissions" && <SubmissionsAdmin />}
          {view === "Overview" && (
            <div className="grid gap-6">
              <PortalHeading title="Tutor dashboard">Track your AA students’ study materials and Al Noor Audit Lab submissions.</PortalHeading>
              <dl className="grid gap-4 sm:grid-cols-3">
                {[
                  ["Assigned students", assigned.length],
                  ["Audit in progress", assigned.filter(student => auditStatus(activity[student.id]?.audit) === "In progress").length],
                  ["Awaiting review", students.filter(student => auditStatus(activity[student.id]?.audit) === "Submitted").length],
                ].map(([label, value]) => (
                  <div key={label} className={panelClass}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="text-2xl font-semibold">{value}</dd></div>
                ))}
              </dl>
              <section className={panelClass}>
                <h2 className="mb-4 text-lg font-semibold">Student progress</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-surface-muted"><tr><th className="p-3">Student</th><th className="p-3">Materials reviewed</th><th className="p-3">Audit Lab</th></tr></thead>
                    <tbody className="divide-y divide-border">
                      {assigned.map(student => (
                        <tr key={student.id}>
                          <td className="p-3"><button type="button" onClick={() => openStudent(student)} className={linkClass}>{names(student)}</button></td>
                          <td className="p-3">{materials.filter(item => materialStatus(activity[student.id], item.id) === "Reviewed").length} / {materials.length}</td>
                          <td className="p-3">{auditStatus(activity[student.id]?.audit)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
              <details className={panelClass}>
                <summary className="cursor-pointer text-sm font-medium">Reset demo data</summary>
                <p className="my-3 text-sm text-muted-foreground">Restore the sample students and remove demo uploads, progress, and submissions from this browser.</p>
                <Button type="button" variant="outline" onClick={async () => {
                  setResetNotice("");
                  if (!window.confirm("Reset this browser’s demo records and uploaded documents?")) return;
                  try {
                    await resetDemoPortal();
                    setSelected("");
                    setResetNotice("Demo data reset.");
                  } catch {
                    setResetNotice("The browser could not reset demo documents.");
                  }
                }}>Reset demo</Button>
                <p role="status" className="mt-2 text-sm text-muted-foreground">{resetNotice}</p>
              </details>
            </div>
          )}
        </div>
      </Container>
    </main>
  );
}
