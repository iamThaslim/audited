"use client";

import Link from "next/link";
import { useState } from "react";
import { BookOpen, Download, ExternalLink, PlayCircle } from "lucide-react";
import { linkClass, panelClass, PortalHeading } from "@/components/demo/PortalUi";
import { type StudentPaper } from "@/data/demo-student";
import { aaExamTitle } from "@/data/study/aa-tuition";
import { materialStatus, openDocument, updateStudent, useDemoStudent, usePortal } from "@/lib/demo-portal";
import { AaExamSections } from "./AaStudyNavigation";

export function PaperStudy({ paper }: { paper: StudentPaper }) {
  const student = useDemoStudent();
  const { materials, activity } = usePortal();
  const [error, setError] = useState("");
  const progress = activity[student.id];

  function track(id: string, reviewed?: boolean) {
    updateStudent(student.id, current => {
      const states = current.materials ??= {};
      const status = states[id] ??= {};
      const now = new Date().toISOString();
      status.opened ??= now;
      if (reviewed === true) status.reviewed = now;
      if (reviewed === false) delete status.reviewed;
    });
  }

  if (!student.assigned) return <p className={panelClass}>Your tutor needs to assign this paper before you can open it.</p>;

  return (
    <div className="grid gap-8">
      <div className="grid gap-3">
        <Link href="/student" className={linkClass}>← My Papers</Link>
        <PortalHeading title={paper.id === "aa" ? aaExamTitle : `${paper.title} (${paper.code})`}>
          {paper.id === "aa" ? "Study the syllabus chapter by chapter and prepare for the March exam." : paper.description}
        </PortalHeading>
      </div>
      {paper.id === "aa" && <AaExamSections />}
      <section aria-labelledby="materials-heading" className="grid gap-4">
        <h2 id="materials-heading" className="text-xl/7 font-semibold">General study materials</h2>
        {error && <p role="alert" className="text-sm text-muted-foreground">{error}</p>}
        {materials.map(item => {
          const Icon = item.type === "video" ? PlayCircle : item.type === "document" ? Download : BookOpen;
          const status = materialStatus(progress, item.id);
          return (
            <article key={item.id} className={`grid gap-4 ${panelClass}`}>
              <div className="flex items-start gap-3">
                <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary-hover" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold">{item.title}</h3>
                  {item.type === "video" && (
                    <a href={item.href} onClick={() => track(item.id)} target="_blank" rel="noopener noreferrer" className={`mt-2 inline-flex items-center gap-2 ${linkClass}`}>
                      Watch on YouTube <ExternalLink aria-hidden="true" className="size-3.5" /><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                  {item.type === "document" && (
                    <button type="button" className={`mt-2 ${linkClass}`} onClick={async () => {
                      setError("");
                      try { await openDocument(item.id, item.filename); track(item.id); }
                      catch { setError(`Could not open ${item.title} in this browser.`); }
                    }}>Download document</button>
                  )}
                  {item.type === "article" && (
                    <details className="mt-2" onToggle={event => { if (event.currentTarget.open) track(item.id); }}>
                      <summary className={`cursor-pointer ${linkClass}`}>Read article</summary>
                      <p className="mt-2 text-sm/6 text-muted-foreground">{item.text}</p>
                    </details>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="flex cursor-pointer items-center gap-2 text-sm">
                  <input type="checkbox" checked={status === "Reviewed"} onChange={event => track(item.id, event.target.checked)} className="size-4 accent-primary" />
                  Reviewed<span className="sr-only"> {item.title}</span>
                </label>
                <span className="text-sm text-muted-foreground">{status}</span>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
