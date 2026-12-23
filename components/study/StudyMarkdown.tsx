"use client";

import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useId } from "react";

const callouts: Record<string, { title: string; style: string }> = {
  tip: { title: "Safna’s tip", style: "border-amber-200 bg-amber-50" },
  trap: { title: "Exam trap", style: "border-rose-200 bg-rose-50" },
  focus: { title: "Exam focus", style: "border-indigo-200 bg-indigo-50" },
  definition: { title: "Definition", style: "border-sky-200 bg-sky-50" },
};

function renderMarkdown(content: string) {
  return <Markdown
    skipHtml remarkPlugins={[remarkGfm]}
    components={{
      table: ({ children }) => <div className="overflow-x-auto rounded-xl border border-border"><table className="w-full border-collapse text-left text-sm">{children}</table></div>,
      th: ({ children }) => <th className="bg-surface-muted p-3">{children}</th>,
      td: ({ children }) => <td className="border-t border-border p-3 align-top">{children}</td>,
      img: ({ src, alt }) => typeof src === "string" && /^\/api\/study\/asset\?id=[0-9a-f-]{36}$/i.test(src)
        // Uploaded diagrams are already served from the authenticated asset route.
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={src} alt={alt ?? ""} loading="lazy" className="mx-auto max-h-[36rem] max-w-full rounded-lg" />
        : null,
      a: ({ href, children }) => <a href={href} className="text-primary-hover underline underline-offset-2">{children}</a>,
    }}
  >{content}</Markdown>;
}

export function StudyMarkdown({ content }: { content: string }) {
  const prefix = useId();
  const chapters = content.trim().split(/(?=^##\s+[^\n]+$)/m);
  const sectionTitle = (part: string) => /^##\s+(.+)$/m.exec(part)?.[1]?.trim();
  const sections = chapters.map((part, index) => ({ index, title: sectionTitle(part) })).filter(part => part.title);
  return <div className="space-y-5">
    {sections.length > 1 && (
      <nav aria-label="Note sections" className="flex flex-wrap gap-2 rounded-xl border border-border bg-surface p-3">
        {sections.map(({ index, title }) => <a key={index} href={"#" + prefix + "-" + index}
          className="rounded-lg bg-primary-10 px-3 py-2 text-sm font-medium text-primary-hover">{title}</a>)}
      </nav>
    )}
    {chapters.map((part, index) => (
      <section key={index} id={prefix + "-" + index} className="scroll-mt-20 space-y-3 rounded-xl border border-border bg-surface p-4 sm:p-6">
        {part.split(/(^:::(?:tip|trap|focus|definition|reveal)(?: [^\n]+)?\n[\s\S]*?^::: *$)/m).filter(Boolean).map((block, blockIndex) => {
          const match = /^:::(\w+)(?: +([^\n]+))?\n([\s\S]*?)\n::: *$/m.exec(block);
          if (match?.[1] === "reveal") return <details key={blockIndex} className="rounded-xl border border-border bg-surface-muted p-4">
            <summary className="cursor-pointer font-semibold">{match[2] || "Reveal answer"}</summary>
            <div className="study-markdown mt-3">{renderMarkdown(match[3])}</div>
          </details>;
          const variant = match && callouts[match[1]];
          return variant ? (
            <div key={blockIndex} className={"rounded-xl border p-4 " + variant.style}>
              <p className="mb-2 font-semibold">{match[2] || variant.title}</p>
              <div className="study-markdown">{renderMarkdown(match[3])}</div>
            </div>
          ) : <div key={blockIndex} className="study-markdown">{renderMarkdown(block)}</div>;
        })}
      </section>
    ))}
  </div>;
}
