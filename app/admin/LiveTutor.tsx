"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { fieldClass, panelClass, PortalHeading } from "@/components/demo/PortalUi";
import { StudyMarkdown } from "@/components/study/StudyMarkdown";
import { WrittenAnswer } from "@/components/study/WrittenAnswer";
import { errorMessage, SignOut, studyApi, StudySession, useStudyData } from "@/components/study/client";
import { Button } from "@/components/ui/Button";
import { exerciseSummary, type Account, type Attempt, type Chapter, type Exercise, type Progress, type Resource } from "@/lib/study/model";

type Student = Pick<Account, "_id" | "name" | "email" | "enrolled">;
type Submission = { _id: string; studentId: string; exercise: Pick<Exercise, "title" | "kind">; submittedAt: string; score?: number; feedback?: { marks: number }; ai?: { status: string } };
type Dashboard = { students: Student[]; chapters: Chapter[]; resources: Resource[]; exercises: Exercise[]; progress: Progress[]; attempts: Submission[]; liveAi: boolean };
type Save = (input: Record<string, unknown> | FormData) => Promise<boolean>;
const tabs = ["Students", "Chapters & materials", "Workout questions", "Submissions"] as const;
type Tab = typeof tabs[number];

const field = (label: string, name: string, value?: string, type = "text", required = true) =>
  <label className="grid gap-1 text-sm font-medium">{label}<input name={name} type={type} defaultValue={value} required={required} className={fieldClass} /></label>;
const textarea = (label: string, name: string, value?: string, required = true) =>
  <label className="grid gap-1 text-sm font-medium">{label}<textarea name={name} defaultValue={value} rows={4} required={required} className={fieldClass} /></label>;
const published = (checked: boolean) => <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={checked} /> Published</label>;

export default function LiveTutor() {
  return <main className="mx-auto grid w-full max-w-6xl gap-5 px-4 py-10 sm:px-8"><StudySession role="tutor"><TutorContent /></StudySession></main>;
}

function TutorContent() {
  const [tab, setTab] = useState<Tab>("Students");
  const [message, setMessage] = useState("");
  const [issue, setIssue] = useState("");
  const [busy, setBusy] = useState(false);
  const { data, setData, error } = useStudyData<Dashboard>("tutor", 30000);
  async function save(input: Record<string, unknown> | FormData) {
    setBusy(true); setIssue(""); setMessage("");
    try {
      const result = await studyApi<{ id?: string }>(input instanceof FormData ? "asset" : "tutor", input);
      const refreshed = await studyApi<Dashboard>("tutor");
      setData(refreshed);
      setMessage(input instanceof FormData ? "File uploaded as a draft. Resource ID: " + result.id : "Saved.");
      return true;
    } catch (error) { setIssue(errorMessage(error)); return false; }
    finally { setBusy(false); }
  }
  return <>
    <div className="flex flex-wrap items-start justify-between gap-3"><PortalHeading title="Tutor dashboard">Manage AA Tuition and review student work.</PortalHeading><SignOut /></div>
    <nav className="flex flex-wrap gap-2" aria-label="Tutor dashboard">
      {tabs.map(item => <Button key={item} type="button" variant={tab === item ? "primary" : "outline"} aria-pressed={tab === item}
        onClick={() => { setTab(item); setMessage(""); setIssue(""); }}>{item}</Button>)}
    </nav>
    {(issue || error) && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{issue || error}</p>}
    {message && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-900">{message}</p>}
    {!data && !error ? <p role="status">Loading the dashboard…</p> : data && (
      <fieldset disabled={busy} className="grid min-w-0 gap-5">
        {tab === "Students" && <Students data={data} save={save} />}
        {tab === "Chapters & materials" && <Materials data={data} save={save} />}
        {tab === "Workout questions" && <Exercises data={data} save={save} />}
        {tab === "Submissions" && <Submissions data={data} save={save} />}
      </fieldset>
    )}
  </>;
}

function Form({ title, children, submit, label = "Save" }: {
  title: string; children: ReactNode; submit: (data: FormData) => Promise<boolean>; label?: string;
}) {
  async function handle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await submit(new FormData(event.currentTarget));
  }
  return <form className={panelClass + " grid gap-3"} onSubmit={handle}>
    <h2 className="font-semibold">{title}</h2>{children}<Button type="submit" className="w-fit">{label}</Button>
  </form>;
}

function Students({ data, save }: { data: Dashboard; save: Save }) {
  const [selected, setSelected] = useState("");
  const student = data.students.find(student => student._id === selected);
  return <div className="grid items-start gap-5 lg:grid-cols-2">
    <Form title="Create a student account" label="Create student" submit={form => save({
      action: "createStudent", name: form.get("name"), email: form.get("email"), password: form.get("password"), enrolled: form.has("enrolled"),
    })}>
      {field("Name", "name")}{field("Email", "email", undefined, "email")}
      <label className="grid gap-1 text-sm font-medium">Temporary password<input name="password" type="password" minLength={12} maxLength={128} required autoComplete="new-password" className={fieldClass} /></label>
      <label className="flex items-center gap-2 text-sm"><input name="enrolled" type="checkbox" defaultChecked /> Assign AA March 2027</label>
    </Form>
    <div className={panelClass + " grid gap-3"}>
      <h2 className="font-semibold">Student progress</h2>
      {data.students.length ? <label className="grid gap-1 text-sm font-medium">Student<select className={fieldClass} value={selected} onChange={event => setSelected(event.target.value)}>
        <option value="">Choose a student</option>{data.students.map(item => <option key={item._id} value={item._id}>{item.name} ({item.email})</option>)}
      </select></label> : <p className="text-sm text-muted-foreground">No student accounts yet.</p>}
      {student && <>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={student.enrolled} onChange={event => void save({
          action: "editStudent", id: student._id, enrolled: event.target.checked,
        })} /> Assigned to AA March 2027</label>
        <form key={student._id} className="grid gap-2" onSubmit={event => {
          event.preventDefault();
          const form = event.currentTarget;
          void save({ action: "editStudent", id: student._id, password: new FormData(form).get("password") }).then(ok => { if (ok) form.reset(); });
        }}>
          <label className="grid gap-1 text-sm">New temporary password<input name="password" type="password" minLength={12} maxLength={128} required className={fieldClass} autoComplete="new-password" /></label>
          <Button type="submit" variant="outline" className="w-fit">Reset password</Button>
        </form>
        <ul className="grid gap-2 text-sm">{data.resources.filter(item => item.kind !== "image" && item.published).map(item => {
          const progress = data.progress.find(entry => entry.studentId === student._id && entry.resourceId === item._id);
          return <li key={item._id} className="flex justify-between gap-3"><span>{item.title}</span><span>{progress?.reviewedAt ? "Reviewed" : progress?.openedAt ? "Opened" : "Not opened"}</span></li>;
        })}</ul>
      </>}
    </div>
  </div>;
}

function ChapterSelect({ chapters, value, onChange }: { chapters: Chapter[]; value: string; onChange: (value: string) => void }) {
  return <label className="grid gap-1 text-sm font-medium">Chapter<select className={fieldClass} value={value} onChange={event => onChange(event.target.value)}>
    <option value="">Choose a chapter</option>{chapters.map(chapter => <option key={chapter._id} value={chapter._id}>{chapter.number} · {chapter.title}</option>)}
  </select></label>;
}

function Materials({ data, save }: { data: Dashboard; save: Save }) {
  const [chapterId, setChapterId] = useState("");
  const [resourceId, setResourceId] = useState("");
  const chapter = data.chapters.find(item => item._id === chapterId);
  const resource = data.resources.find(item => item._id === resourceId);
  return <div className="grid gap-5">
    <ChapterSelect chapters={data.chapters} value={chapterId} onChange={id => { setChapterId(id); setResourceId(""); }} />
    <Form key={chapterId} title={chapter ? "Edit chapter" : "Create a chapter"} submit={form => save({
      action: "saveChapter", id: chapter?._id, title: form.get("title"), number: Number(form.get("number")), published: form.has("published"),
    })}>
      {field("Chapter number", "number", chapter?.number.toString(), "number")}{field("Title", "title", chapter?.title)}
      {published(chapter?.published ?? false)}
    </Form>
    {chapter && <>
      <div className={panelClass + " grid gap-3"}><h2 className="font-semibold">Chapter resources</h2>
        <Button type="button" variant="outline" className="w-fit" onClick={() => setResourceId("")}>New resource</Button>
        {data.resources.filter(item => item.chapterId === chapter._id).map(item => <div key={item._id} className="flex flex-wrap items-center gap-3 text-sm">
          <span className="min-w-32 font-medium">{item.title} · {item.published ? "Published" : "Draft"}</span>
          {item.kind === "markdown" || item.kind === "video" ? <Button type="button" variant="ghost" onClick={() => setResourceId(item._id)}>Edit</Button>
            : <>
              <a className="font-medium text-primary-hover" href={"/api/study/asset?id=" + item._id}>Open file</a>
              {item.kind === "image" && <code className="break-all text-xs">{"![Description](/api/study/asset?id=" + item._id + ")"}</code>}
              <Button type="button" variant="outline" onClick={() => void save({ action: "publishResource", id: item._id, published: !item.published })}>
                {item.published ? "Unpublish" : "Publish"}
              </Button>
            </>}
        </div>)}
      </div>
      <ResourceForm key={resourceId || chapterId} chapterId={chapter._id} resource={resource} save={save} />
      <Form title="Upload a diagram or supplementary PDF" label="Upload draft" submit={form => { form.set("chapterId", chapter._id); return save(form); }}>
        {field("Title", "title")}
        <label className="grid gap-1 text-sm">File up to 4 MB<input name="file" type="file" accept="application/pdf,image/png,image/jpeg,image/webp,image/svg+xml" required className={fieldClass} /></label>
      </Form>
    </>}
  </div>;
}

function ResourceForm({ chapterId, resource, save }: { chapterId: string; resource?: Resource; save: Save }) {
  const [kind, setKind] = useState(resource?.kind === "video" ? "video" : "markdown");
  const [content, setContent] = useState(resource?.content ?? "");
  const [preview, setPreview] = useState(false);
  const [importError, setImportError] = useState("");
  return <>
    <Form title={resource ? "Edit resource" : "Add notes or video"} submit={form => save({
      action: "saveResource", id: resource?._id, chapterId, title: form.get("title"), kind, content, published: form.has("published"),
    })}>
      {field("Title", "title", resource?.title)}
      <label className="grid gap-1 text-sm font-medium">Type<select className={fieldClass} value={kind} onChange={event => { setKind(event.target.value); setContent(""); setPreview(false); }}>
        <option value="markdown">Pictorial notes (Markdown)</option><option value="video">YouTube video</option>
      </select></label>
      {kind === "markdown" ? <>
        <label className="grid gap-1 text-sm">Import a Markdown file<input type="file" accept=".md,.markdown,text/markdown,text/plain" className={fieldClass}
          onChange={async event => {
            const file = event.target.files?.[0];
            if (!file) return;
            if (!/\.(md|markdown)$/i.test(file.name) || file.size > 250000) { setImportError("Choose a .md file under 250 KB."); return; }
            try { setContent(await file.text()); setImportError(""); } catch { setImportError("The file could not be read."); }
          }} /></label>
        {importError && <p role="alert">{importError}</p>}
        <label className="grid gap-1 text-sm">Notes<textarea className={fieldClass} rows={12} required maxLength={250000} value={content} onChange={event => setContent(event.target.value)} /></label>
        <p className="text-sm text-muted-foreground">Use Markdown headings, tables and uploaded diagrams. Use :::tip, :::trap, :::focus, :::definition or :::reveal on a line, then close the block with :::.</p>
        <Button type="button" variant="outline" className="w-fit" onClick={() => setPreview(!preview)}>{preview ? "Hide preview" : "Preview notes"}</Button>
      </> : <label className="grid gap-1 text-sm">YouTube link<input type="url" className={fieldClass} required value={content} onChange={event => setContent(event.target.value)} /></label>}
      {published(resource?.published ?? false)}
    </Form>
    {preview && kind === "markdown" && content.trim() && <StudyMarkdown content={content} />}
  </>;
}

function Exercises({ data, save }: { data: Dashboard; save: Save }) {
  const [chapterId, setChapterId] = useState("");
  const [exerciseId, setExerciseId] = useState("");
  const exercise = data.exercises.find(item => item._id === exerciseId);
  return <>
    <ChapterSelect chapters={data.chapters} value={chapterId} onChange={id => { setChapterId(id); setExerciseId(""); }} />
    {chapterId && <>
      <label className="grid gap-1 text-sm">Exercise<select className={fieldClass} value={exerciseId} onChange={event => setExerciseId(event.target.value)}>
        <option value="">New exercise</option>{data.exercises.filter(item => item.chapterId === chapterId).map(item =>
          <option key={item._id} value={item._id}>{item.title} · {item.published ? "Published" : "Draft"}</option>)}
      </select></label>
      <ExerciseForm key={exerciseId || chapterId} chapterId={chapterId} exercise={exercise} save={save} />
    </>}
  </>;
}

function ExerciseForm({ chapterId, exercise, save }: { chapterId: string; exercise?: Exercise; save: Save }) {
  const [kind, setKind] = useState(exercise?.kind ?? "mcq");
  const [rows, setRows] = useState(exercise?.questions.length ?? 1);
  return <Form title={exercise ? "Edit workout questions" : "Create workout questions"} submit={form => {
    const string = (name: string) => String(form.get(name) ?? "");
    const questions = Array.from({ length: rows }, (_, index) => kind === "mcq" ? {
      prompt: string("prompt" + index), options: string("options" + index).split("\n").map(line => line.trim()).filter(Boolean),
      answer: Number(form.get("answer" + index)) - 1, explanation: string("explanation" + index),
    } : { prompt: string("prompt" + index), scenario: string("scenario" + index), marks: Number(form.get("marks" + index)),
      modelAnswer: string("modelAnswer" + index), rubric: string("rubric" + index) });
    return save({ action: "saveExercise", id: exercise?._id, chapterId, title: form.get("title"), published: form.has("published"), kind, questions });
  }}>
    {field("Title", "title", exercise?.title)}
    <label className="grid gap-1 text-sm">Type<select className={fieldClass} value={kind} disabled={Boolean(exercise)}
      onChange={event => { setKind(event.target.value as Exercise["kind"]); setRows(1); }}>
      <option value="mcq">Section A — Multiple choice</option><option value="theory">Section B — Written questions</option>
    </select></label>
    {Array.from({ length: rows }, (_, index) => {
      const item = exercise?.questions[index];
      return <fieldset key={kind + index} className="grid gap-3 rounded-lg border border-border p-4">
        <legend className="px-2 text-sm font-semibold">Question {index + 1}</legend>
        {textarea("Question", "prompt" + index, item?.prompt)}
        {kind === "mcq" ? <>
          {textarea("Answer options, one per line", "options" + index, item && "options" in item ? item.options.join("\n") : undefined)}
          {field("Correct option number (starting at 1)", "answer" + index, item && "answer" in item ? String(item.answer + 1) : undefined, "number")}
          {textarea("Explanation", "explanation" + index, item && "explanation" in item ? item.explanation : undefined)}
        </> : <>
          {textarea("Scenario (optional)", "scenario" + index, item && "scenario" in item ? item.scenario : undefined, false)}
          {field("Available marks", "marks" + index, item && "marks" in item ? String(item.marks) : undefined, "number")}
          {textarea("Model answer", "modelAnswer" + index, item && "modelAnswer" in item ? item.modelAnswer : undefined)}
          {textarea("Marking criteria", "rubric" + index, item && "rubric" in item ? item.rubric : undefined)}
        </>}
      </fieldset>;
    })}
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" disabled={rows >= (kind === "mcq" ? 40 : 20)} onClick={() => setRows(rows + 1)}>Add question</Button>
      {rows > 1 && <Button type="button" variant="ghost" onClick={() => setRows(rows - 1)}>Remove last question</Button>}
    </div>
    {published(exercise?.published ?? false)}
  </Form>;
}

function Submissions({ data, save }: { data: Dashboard; save: Save }) {
  const [selected, setSelected] = useState("");
  return <>
    <div className={panelClass + " grid gap-3"}><h2 className="font-semibold">Student submissions</h2>
      {!data.attempts.length && <p className="text-sm text-muted-foreground">Submitted answers will appear here.</p>}
      {data.attempts.map(item => <button key={item._id} type="button" onClick={() => setSelected(item._id)}
        aria-pressed={selected === item._id} className="rounded-lg border border-border p-3 text-left text-sm hover:bg-surface-muted aria-pressed:bg-primary-10">
        {data.students.find(student => student._id === item.studentId)?.name ?? "Student"} · {item.exercise.title} · {item.exercise.kind === "mcq" ? "MCQ score " + item.score : item.feedback ? "Reviewed" : "Awaiting review"}
      </button>)}
    </div>
    {selected && <SubmissionDetail key={selected} id={selected} save={save} liveAi={data.liveAi} />}
  </>;
}

function SubmissionDetail({ id, save, liveAi }: { id: string; save: Save; liveAi: boolean }) {
  const { data, error, setData } = useStudyData<{ attempt: Attempt; student?: Student }>("tutor?attempt=" + id, 5000);
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>Loading the submission…</p>;
  const { attempt, student } = data;
  const refresh = async (input: Record<string, unknown>) => {
    const ok = await save(input);
    if (ok) setData(await studyApi("tutor?attempt=" + id));
    return ok;
  };
  return <>
    <div className={panelClass}><h2 className="font-semibold">{student?.name} · {attempt.exercise.title}</h2>
      <p className="text-sm text-muted-foreground">Submitted {attempt.submittedAt && new Date(attempt.submittedAt).toLocaleString()}</p></div>
    {attempt.exercise.questions.map((question, index) => <div key={index} className={panelClass + " grid gap-3"}>
      <h3 className="whitespace-pre-wrap font-semibold">{index + 1}. {question.prompt}</h3>
      {"options" in question ? <><p>Student chose: {question.options[attempt.choices?.[index] ?? -1]}</p><p>Correct answer: {question.options[question.answer]}</p></>
        : <>{attempt.answers[index] ? <WrittenAnswer initial={attempt.answers[index]} disabled label={"Submitted answer " + (index + 1)} onChange={() => {}} /> : <p>Unanswered</p>}
        <details><summary className="cursor-pointer font-medium">Marking guide</summary><p className="mt-2 whitespace-pre-wrap">{question.rubric}</p></details></>}
    </div>)}
    {attempt.exercise.kind === "theory" && <>
      <div className={panelClass + " grid gap-3"}><h2 className="font-semibold">AI practice feedback</h2>
        <p className="whitespace-pre-wrap text-sm/6">{attempt.ai?.text || (attempt.ai?.status === "pending" ? "Feedback is being prepared." : "Unavailable")}</p>
        {liveAi && attempt.ai?.status !== "ready" && <Button type="button" variant="outline" className="w-fit" onClick={() => void refresh({ action: "retryAi", id })}>Retry AI feedback</Button>}
      </div>
      <Form key={String(attempt.feedback?.at ?? "")} title={"Tutor feedback · " + exerciseSummary(attempt.exercise).marks + " marks available"} label="Publish feedback"
        submit={form => refresh({ action: "feedback", id, marks: Number(form.get("marks")), text: form.get("text") })}>
        {field("Marks", "marks", attempt.feedback?.marks.toString(), "number")}
        {textarea("Feedback", "text", attempt.feedback?.text)}
      </Form>
    </>}
  </>;
}
