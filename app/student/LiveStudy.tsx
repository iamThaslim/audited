"use client";

import Link from "next/link";
import { BookOpen, ListChecks } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { fieldClass, linkClass, panelClass, PortalHeading } from "@/components/demo/PortalUi";
import { StudyMarkdown } from "@/components/study/StudyMarkdown";
import { errorMessage, studyApi, useStudyData, useStudyUser } from "@/components/study/client";
import { Button } from "@/components/ui/Button";
import { aaExamTitle, aaTuitionPath, aaExamPath } from "@/data/study/aa-tuition";
import type { Chapter, Progress, Resource } from "@/lib/study/model";

type ResourceCard = Omit<Resource, "content">;
type ExerciseCard = { id: string; chapterId: string; title: string; kind: "mcq" | "theory"; count: number; marks: number };
type Catalogue = { chapters: Chapter[]; resources: ResourceCard[]; progress: Progress[]; exercises: ExerciseCard[];
  attempts: { id: string; exercise: ExerciseCard; score?: number; submittedAt?: string; reviewed: boolean }[] };

export function StudentExam({ landing = false }: { landing?: boolean }) {
  const user = useStudyUser();
  return <section className="grid gap-6">
    {!landing && <Link className={linkClass} href="/student">← My Papers</Link>}
    <PortalHeading title={landing ? "My Papers" : aaExamTitle}>{landing ? "Open a paper assigned by your tutor." : "Study chapter by chapter and practise for the exam."}</PortalHeading>
    {user.enrolled ? <div className="grid gap-4 sm:grid-cols-2">
      <Link href={landing ? aaExamPath : aaTuitionPath} className="grid gap-3 rounded-2xl bg-linear-to-br from-blue-800 to-indigo-600 p-6 text-white">
        <BookOpen aria-hidden="true" className="size-6" />
        <h2 className="text-xl font-semibold">{landing ? aaExamTitle : "Tuition"}</h2>
        <p className="text-sm text-blue-50">Chapter notes and workout questions.</p>
      </Link>
      <div className={panelClass}><h2 className="mb-2 font-semibold">{landing ? "Practical Audit" : "Revision"}</h2><p className="text-sm text-muted-foreground">Coming soon</p></div>
    </div> : <p className={panelClass}>Your tutor needs to assign AA before you can open it.</p>}
  </section>;
}

export function StudyBreadcrumb({ chapter }: { chapter?: Chapter }) {
  return <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm">
    <Link href="/student" className={linkClass}>My Papers</Link><span aria-hidden="true">›</span>
    <Link href={aaExamPath} className={linkClass}>{aaExamTitle}</Link><span aria-hidden="true">›</span>
    {chapter ? <><Link href={aaTuitionPath} className={linkClass}>Tuition</Link><span aria-hidden="true">›</span>
      <Link href={aaTuitionPath + "/" + chapter._id} className={linkClass}>Chapter {chapter.number}</Link></> : <span aria-current="page">Tuition</span>}
  </nav>;
}

export function LiveCatalogue({ chapterId, progressOnly }: { chapterId?: string; progressOnly?: boolean }) {
  const user = useStudyUser();
  return user.enrolled ? <CatalogueContent key={chapterId ?? (progressOnly ? "progress" : "chapters")} chapterId={chapterId} progressOnly={progressOnly} />
    : <p className={panelClass}>Your tutor needs to assign AA before you can open it.</p>;
}

function CatalogueContent({ chapterId, progressOnly }: { chapterId?: string; progressOnly?: boolean }) {
  const { data, error } = useStudyData<Catalogue>("student");
  const [workout, setWorkout] = useState(false);
  const status = (resourceId: string) => {
    const tracked = data?.progress.find(item => item.resourceId === resourceId);
    return tracked?.reviewedAt ? "Reviewed" : tracked?.openedAt ? "Opened" : "Not opened";
  };
  if (error) return <p role="alert" className={panelClass}>{error}</p>;
  if (!data) return <p role="status">Loading your study materials…</p>;
  if (progressOnly) return <section className="grid gap-5">
    <PortalHeading title="My Progress">See material activity, quiz scores, and tutor feedback.</PortalHeading>
    <section className={panelClass}><h2 className="font-semibold">Study materials</h2>
      {data.resources.length ? <ul className="mt-3 grid gap-2">{data.resources.map(item => <li key={item._id} className="flex justify-between gap-3 text-sm"><span>{item.title}</span><span>{status(item._id)}</span></li>)}</ul>
        : <p className="mt-3 text-sm text-muted-foreground">Your tutor hasn’t published any materials yet.</p>}</section>
    <section className={panelClass}><h2 className="font-semibold">Workout questions</h2>
      {data.attempts.length ? <ul className="mt-3 grid gap-2">{data.attempts.map(item => <li key={item.id} className="flex flex-wrap justify-between gap-3 text-sm">
        <Link className={linkClass} href={"/student/practice?attempt=" + item.id}>{item.exercise.title}</Link>
        <span>{item.score !== undefined ? item.score + " / " + item.exercise.marks : item.reviewed ? "Feedback available" : item.submittedAt ? "Submitted" : "In progress"}</span>
      </li>)}</ul> : <p className="mt-3 text-sm text-muted-foreground">Your attempts will appear here.</p>}</section>
  </section>;
  if (!chapterId) return <section className="grid gap-5">
    <StudyBreadcrumb /><PortalHeading title="Tuition">Choose a chapter for the {aaExamTitle}.</PortalHeading>
    {data.chapters.length ? <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{data.chapters.map(chapter => {
      const count = data.resources.filter(item => item.chapterId === chapter._id).length + data.exercises.filter(item => item.chapterId === chapter._id).length;
      return <li key={chapter._id}><Link href={aaTuitionPath + "/" + chapter._id} className="flex min-h-24 items-center gap-4 rounded-xl border border-l-4 border-border border-l-primary bg-surface p-4 hover:bg-surface-muted">
        <span className="text-xl font-semibold text-primary-hover">{chapter.number}</span>
        <span><strong className="block">{chapter.title}</strong><span className="text-sm text-muted-foreground">{count ? count + (count === 1 ? " resource" : " resources") : "Coming soon"}</span></span>
      </Link></li>;
    })}</ol> : <p className={panelClass}>Your tutor hasn’t published any chapters yet.</p>}
  </section>;

  const chapter = data.chapters.find(item => item._id === chapterId);
  if (!chapter) return <p className={panelClass}>This chapter is unavailable.</p>;
  const resources = data.resources.filter(item => item.chapterId === chapterId);
  const exercises = data.exercises.filter(item => item.chapterId === chapterId);
  return <section className="grid gap-5">
    <StudyBreadcrumb chapter={chapter} />
    <PortalHeading title={"Chapter " + chapter.number + " · " + chapter.title}>{aaExamTitle} · Tuition</PortalHeading>
    <div className="flex flex-wrap gap-2 border-b border-border pb-2" aria-label="Chapter resources">
      <Button type="button" variant={workout ? "ghost" : "outline"} aria-pressed={!workout} onClick={() => setWorkout(false)}>Safna’s notes</Button>
      <Button type="button" variant={workout ? "outline" : "ghost"} aria-pressed={workout} onClick={() => setWorkout(true)}>Workout questions</Button>
    </div>
    {workout ? (["mcq", "theory"] as const).map(kind => {
      const items = exercises.filter(item => item.kind === kind);
      return <section key={kind} className={panelClass}><h2 className="flex items-center gap-2 font-semibold"><ListChecks size={19} aria-hidden="true" />
        {kind === "mcq" ? "Section A · Multiple-choice questions" : "Section B · Written questions"}</h2>
        {items.length ? <ul className="mt-3 grid gap-3">{items.map(item => <li key={item.id}>
          <Link className={linkClass} href={"/student/practice?exercise=" + item.id}>{item.title}</Link>
          <p className="text-sm text-muted-foreground">{item.count} {item.count === 1 ? "question" : "questions"} · {item.marks} marks</p>
        </li>)}</ul> : <p className="mt-3 text-sm text-muted-foreground">Coming soon</p>}
      </section>;
    }) : resources.length ? resources.map(resource => <div key={resource._id} className={panelClass}>
      <Link className={linkClass} href={aaTuitionPath + "/" + chapterId + "/notes?resource=" + resource._id}>{resource.title}</Link>
      <p className="mt-1 text-sm text-muted-foreground">{status(resource._id)}</p>
    </div>) : <p className={panelClass}>Safna’s notes for this chapter are coming soon.</p>}
  </section>;
}

export function LiveNotes({ chapterId }: { chapterId: string }) {
  const resourceId = useSearchParams().get("resource");
  if (!resourceId) return <p className={panelClass}>Select a resource from the <Link href={aaTuitionPath + "/" + chapterId} className={linkClass}>chapter page</Link>.</p>;
  return <NotesContent key={resourceId} chapterId={chapterId} resourceId={resourceId} />;
}

function NotesContent({ chapterId, resourceId }: { chapterId: string; resourceId: string }) {
  const catalogue = useStudyData<Catalogue>("student");
  const resource = catalogue.data?.resources.find(item => item._id === resourceId && item.chapterId === chapterId);
  const error = catalogue.error;
  if (error) return <p role="alert">{error}</p>;
  if (!catalogue.data) return <p role="status">Loading your study materials…</p>;
  if (!resource) return <p className={panelClass}>This resource is unavailable.</p>;
  return <ResourceReader resource={resource} reviewed={Boolean(catalogue.data.progress.find(item => item.resourceId === resourceId)?.reviewedAt)} />;
}

function ResourceReader({ resource, reviewed }: { resource: ResourceCard; reviewed: boolean }) {
  const [status, setStatus] = useState(reviewed);
  const [error, setError] = useState("");
  const path = resource.kind === "pdf" ? "" : "student?resource=" + resource._id;
  const data = useStudyData<{ resource?: Resource }>(path);
  const record = async (reviewed?: boolean) => {
    try {
      await studyApi("student", { action: "progress", id: resource._id, reviewed });
      if (reviewed !== undefined) setStatus(reviewed);
      setError("");
    } catch (error) { setError(errorMessage(error)); }
  };
  return <article className="grid gap-5">
    <Link className={linkClass} href={aaTuitionPath + "/" + resource.chapterId}>← Back to chapter</Link>
    <PortalHeading title={resource.title} />
    {resource.kind === "pdf" ? <a className={linkClass} href={"/api/study/asset?id=" + resource._id} onClick={() => void record()}>Download PDF</a>
      : data.error ? <p role="alert">{data.error}</p> : !data.data?.resource ? <p>Loading resource…</p>
      : resource.kind === "video" ? <a className={linkClass} href={data.data.resource.content} target="_blank" rel="noreferrer" onClick={() => void record()}>Watch on YouTube</a>
      : <MarkdownReader id={resource._id} content={data.data.resource.content} />}
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={status}
      className={fieldClass} onChange={event => void record(event.target.checked)} /> Mark as reviewed</label>
    {error && <p role="alert">{error}</p>}
  </article>;
}

function MarkdownReader({ id, content }: { id: string; content: string }) {
  const [error, setError] = useState("");
  return <div data-study-print className="grid gap-4">
    <Button type="button" variant="outline" className="w-fit print:hidden" onClick={() => {
      const closed = [...document.querySelectorAll<HTMLDetailsElement>("[data-study-print] details:not([open])")];
      const restore = () => closed.forEach(detail => { detail.open = false; });
      closed.forEach(detail => { detail.open = true; });
      window.addEventListener("afterprint", restore, { once: true });
      window.print();
    }}>Print or save PDF</Button>
    <StudyMarkdown content={content} /><MarkOpened id={id} onError={setError} />{error && <p role="alert">{error}</p>}
  </div>;
}

function MarkOpened({ id, onError }: { id: string; onError: (value: string) => void }) {
  useEffect(() => { void studyApi("student", { action: "progress", id }).catch(error => onError(errorMessage(error))); }, [id, onError]);
  return null;
}
