"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { ArrowRight, BookOpen, ListChecks, RotateCcw } from "lucide-react";
import { linkClass, panelClass } from "@/components/demo/PortalUi";
import { Button } from "@/components/ui/Button";
import { aaExamPath, aaExamTitle, aaTuitionPath } from "@/data/study/aa-tuition";
import { useDemoStudent } from "@/lib/demo-portal";

export function AaAssignment({ children }: { children: ReactNode }) {
  const student = useDemoStudent();
  return student.assigned ? children : <p className={panelClass}>Your tutor needs to assign AA before you can open it.</p>;
}

export function AaBreadcrumb({ chapter }: { chapter?: number }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
      <Link href="/student" className={linkClass}>My Papers</Link><span aria-hidden="true">›</span>
      <Link href={aaExamPath} className={linkClass}>{aaExamTitle}</Link><span aria-hidden="true">›</span>
      {chapter ? (
        <><Link href={aaTuitionPath} className={linkClass}>Tuition</Link><span aria-hidden="true">›</span><span aria-current="page">Chapter {chapter}</span></>
      ) : <span aria-current="page">Tuition</span>}
    </nav>
  );
}

export function AaExamSections() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Link href={aaTuitionPath} className="group grid gap-3 rounded-2xl bg-linear-to-br from-blue-800 to-indigo-600 p-6 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
        <div className="flex items-center justify-between gap-3">
          <BookOpen aria-hidden="true" className="size-6" />
          <ArrowRight aria-hidden="true" className="size-5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
        </div>
        <h2 className="text-xl font-semibold">Tuition</h2>
        <p className="text-sm/6 text-blue-50">Chapter-by-chapter notes and workout questions.</p>
      </Link>
      <section className="grid content-start gap-3 rounded-2xl border border-border bg-surface p-6">
        <RotateCcw aria-hidden="true" className="size-6 text-primary-hover" />
        <h2 className="text-xl font-semibold">Revision</h2>
        <p className="text-sm/6 text-muted-foreground">Coming soon</p>
      </section>
    </div>
  );
}

const resourceTabs = ["Safna’s notes", "Workout questions"];

export function ChapterResources({ notesHref }: { notesHref?: string }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  return (
    <div className="grid gap-4">
      <div role="tablist" aria-label="Chapter resources" className="flex flex-wrap gap-x-4 border-b border-border">
        {resourceTabs.map((label, index) => (
          <button key={label} ref={element => { tabs.current[index] = element; }}
            type="button" role="tab" id={`chapter-tab-${index}`} aria-controls={`chapter-panel-${index}`}
            aria-selected={active === index} tabIndex={active === index ? 0 : -1}
            className="-mb-px min-h-11 border-b-2 border-transparent px-2 text-sm font-semibold text-muted-foreground focus-visible:outline-2 focus-visible:outline-primary aria-selected:border-primary aria-selected:text-primary-hover"
            onClick={() => setActive(index)}
            onKeyDown={event => {
              let next: number;
              switch (event.key) {
                case "ArrowRight":
                case "ArrowLeft": next = 1 - index; break;
                case "Home": next = 0; break;
                case "End": next = 1; break;
                default: return;
              }
              event.preventDefault();
              setActive(next);
              tabs.current[next]?.focus();
            }}>
            {label}
          </button>
        ))}
      </div>

      <div role="tabpanel" id="chapter-panel-0" aria-labelledby="chapter-tab-0" tabIndex={0} hidden={active !== 0}>
        {notesHref ? (
          <div className={`${panelClass} flex flex-wrap items-center justify-between gap-4`}>
            <div className="flex items-start gap-3">
              <BookOpen aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary-hover" />
              <div>
                <h2 className="font-semibold">Pictorial notes</h2>
                <p className="mt-1 text-sm text-muted-foreground">Draft for Safna’s review</p>
              </div>
            </div>
            <Button href={notesHref} variant="outline">Open pictorial notes <ArrowRight aria-hidden="true" className="size-4" /></Button>
          </div>
        ) : <p className={panelClass}>Safna’s notes for this chapter are coming soon.</p>}
      </div>

      <div role="tabpanel" id="chapter-panel-1" aria-labelledby="chapter-tab-1" tabIndex={0} hidden={active !== 1}>
        <div className="grid gap-3 sm:grid-cols-2">
          {[{ section: "A", title: "Multiple-choice questions" }, { section: "B", title: "Written questions" }].map(({ section, title }) => (
            <section key={section} className={`${panelClass} grid content-start gap-2`}>
              <ListChecks aria-hidden="true" className="size-5 text-primary-hover" />
              <h2 className="font-semibold">Section {section} · {title}</h2>
              <p className="text-sm/6 text-muted-foreground">Coming soon</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
