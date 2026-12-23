"use client";

import { ArrowRight, BookOpen, ClipboardList } from "lucide-react";
import { panelClass, PortalHeading } from "@/components/demo/PortalUi";
import { Button } from "@/components/ui/Button";
import { ASSIGNED_PAPERS } from "@/data/demo-student";
import { aaExamTitle } from "@/data/study/aa-tuition";
import { auditStatus, materialStatus, useDemoStudent, usePortal } from "@/lib/demo-portal";

export function StudentProfile() {
  const student = useDemoStudent();
  const fields = [["First name", student.firstName], ["Last name", student.lastName], ["Email address", student.email]];
  return (
    <section className="grid gap-8">
      <PortalHeading title="Personal information">Your tutor manages the details on your student account.</PortalHeading>
      <dl className="grid gap-6 sm:grid-cols-2">
        {fields.map(([label, value]) => (
          <div key={label} className="grid gap-2">
            <dt className="text-sm font-medium">{label}</dt>
            <dd className="min-h-9 break-words rounded-lg border border-border bg-surface px-3 py-2 text-sm/5">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function StudentPapers() {
  const student = useDemoStudent();
  const { activity } = usePortal();
  const papers = student.assigned ? ASSIGNED_PAPERS : [];
  const audit = activity[student.id]?.audit;
  return (
    <section className="grid gap-8">
      <PortalHeading title="My Papers">Open a paper assigned by your tutor to find your study materials.</PortalHeading>
      {papers.length ? (
        <div className="grid gap-6 sm:grid-cols-2">
          {papers.map(paper => (
            <article key={paper.id} className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface">
              <div aria-hidden="true" className="flex min-h-32 items-center gap-4 bg-linear-to-br from-primary-10 to-surface-muted px-6 py-4 text-primary-hover">
                <BookOpen className="size-8" /><span className="text-3xl font-semibold">{paper.code}</span>
              </div>
              <div className="grid gap-4 p-6">
                <h2 className="text-lg/6 font-semibold">{paper.id === "aa" ? aaExamTitle : `${paper.title} (${paper.code})`}</h2>
                <p className="text-sm/6 text-muted-foreground">{paper.id === "aa" ? "Chapter-by-chapter tuition and final revision." : paper.description}</p>
                <Button href={`/student/papers/${paper.id}`} variant="outline" className="w-full bg-surface-muted">
                  {paper.id === "aa" ? "Open exam area" : "Open paper"} <ArrowRight aria-hidden="true" className="size-4" />
                </Button>
              </div>
            </article>
          ))}
          {papers.some(({ id }) => id === "aa") && (
            <article className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface">
              <div aria-hidden="true" className="flex min-h-32 items-center bg-linear-to-br from-teal-100 to-surface-muted px-6 py-4 text-teal-800">
                <ClipboardList className="size-9" />
              </div>
              <div className="grid gap-4 p-6">
                <h2 className="text-lg/6 font-semibold">Practical Audit</h2>
                <p className="text-sm/6 text-muted-foreground">Al Noor Audit Lab · {auditStatus(audit)}</p>
                <div className="flex flex-wrap gap-2">
                  <Button href="/student/audit" variant="outline">{audit?.submitted ? "View submission" : audit?.started ? "Resume audit" : "Open Audit Lab"}</Button>
                  <Button href="/student/practice" variant="ghost">Practice MCQs</Button>
                </div>
              </div>
            </article>
          )}
        </div>
      ) : <p className={panelClass}>Your assigned papers will appear here.</p>}
    </section>
  );
}

export function StudentProgress() {
  const student = useDemoStudent();
  const { activity, materials } = usePortal();
  const progress = activity[student.id];
  const reviewed = materials.filter(item => materialStatus(progress, item.id) === "Reviewed").length;
  return (
    <section className="grid gap-8">
      <PortalHeading title="My Progress">Track the materials you’ve reviewed and the work you’ve submitted.</PortalHeading>
      {student.assigned ? (
        <article className={`grid gap-4 ${panelClass}`}>
          <h2 className="text-lg font-semibold">Audit &amp; Assurance (AA)</h2>
          <label htmlFor="paper-progress-aa" className="grid gap-2 text-sm">
            {reviewed} of {materials.length} materials reviewed
            <progress id="paper-progress-aa" value={reviewed} max={materials.length || 1} className="h-2 w-full accent-primary" />
          </label>
          <p className="text-sm">Audit Lab: {auditStatus(progress?.audit)}</p>
          {progress?.quiz && <p className="text-sm">MCQ result: {progress.quiz.score} / {progress.quiz.total}</p>}
          {progress?.audit?.feedback && <div><h3 className="font-semibold">Tutor feedback</h3><p className="whitespace-pre-wrap text-sm">{progress.audit.feedback.text}</p></div>}
        </article>
      ) : <p className={panelClass}>Progress will appear after your tutor assigns AA.</p>}
    </section>
  );
}
