"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BookOpen, ExternalLink, PlayCircle } from "lucide-react";
import { linkClass, panelClass, PortalHeading } from "@/components/demo/PortalUi";
import { type StudentPaper } from "@/data/demo-student";
import { aaExamTitle } from "@/data/study/aa-tuition";
import { materialStatus, readDocument, updateStudent, useDemoStudent, usePortal } from "@/lib/demo-portal";
import { AaExamSections } from "./AaStudyNavigation";
import { WatermarkedNotes } from "@/components/study/WatermarkedNotes";

export function PaperStudy({ paper }: { paper: StudentPaper }) {
  const student = useDemoStudent();
  const { materials, activity } = usePortal();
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
        {materials.map(item => {
          const Icon = item.type === "video" ? PlayCircle : BookOpen;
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
                    <details className="mt-2 print:hidden" onToggle={event => { if (event.currentTarget.open) track(item.id); }}>
                      <summary className={`cursor-pointer ${linkClass}`}>Read document</summary>
                      {item.filename.toLowerCase().endsWith(".pdf")
                        ? <WatermarkedNotes><LocalNotes id={item.id} /></WatermarkedNotes>
                        : <p>Ask your tutor for a PDF version to read here.</p>}
                    </details>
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

function LocalNotes({ id }: { id: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const element = container.current!;
    let cancelled = false;
    async function render() {
      const file = await readDocument(id);
      const { PDFiumLibrary } = await import("@hyzyla/pdfium/inline");
      const library = await PDFiumLibrary.init();
      try {
        const pdf = await library.loadDocument(new Uint8Array(await file.arrayBuffer()));
        try {
          for (const page of pdf.pages()) {
            const { width, height, data } = await page.render({ scale: 2, render: "bitmap" });
            if (cancelled) return;
            const canvas = document.createElement("canvas");
            canvas.width = width;
            canvas.height = height;
            canvas.className = "w-full";
            canvas.setAttribute("aria-label", page.getText());
            canvas.getContext("2d")!.putImageData(new ImageData(new Uint8ClampedArray(data), width, height), 0, 0);
            element.append(canvas);
            page.close();
          }
        } finally {
          pdf.destroy();
        }
      } finally {
        library.destroy();
      }
    }
    render().catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; element.replaceChildren(); };
  }, [id]);

  return error ? <p role="alert">This document could not be opened.</p> : (
    <div ref={container} onContextMenu={event => event.preventDefault()} />
  );
}
