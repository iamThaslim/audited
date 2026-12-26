"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type Page = { width: number; height: number; text: string };

export function NotePages({ source }: { source: string }) {
  const [pages, setPages] = useState<Page[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    fetch(source, { signal: controller.signal })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        setPages(data.pages);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("These notes are unavailable. Please try again.");
      });
    return () => controller.abort();
  }, [source]);

  if (error) return <p role="alert">{error}</p>;
  if (!pages) return <p role="status">Loading notes…</p>;
  return (
    <div className="mx-auto grid max-w-4xl gap-4 print:hidden">
      {pages.map(({ width, height, text }, index) => (
        <Image
          key={index}
          src={source + "&page=" + (index + 1)}
          alt={text || "Page " + (index + 1)}
          width={width}
          height={height}
          unoptimized
          draggable={false}
          onContextMenu={event => event.preventDefault()}
          className="h-auto w-full rounded-xl border border-border bg-white shadow-xs"
        />
      ))}
    </div>
  );
}
