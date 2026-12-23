"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, UserRound } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const cardTones = {
  sky: "bg-[#e3f2f8] text-[#345e75]",
  blue: "bg-[#dfe9fc] text-[#355584]",
  green: "bg-[#e6f4eb] text-[#38664a]",
  rose: "bg-[#faeaea] text-[#7f4444]",
  amber: "bg-[#fbf3e6] text-[#765226]",
};

export type MentorProfile = {
  id: string;
  name: string;
  role: string;
  tone?: keyof typeof cardTones;
  portrait?: string;
  initials?: string;
  sample?: boolean;
  profileHref?: string;
  links?: readonly { label: string; href: string }[];
};

function MentorCard({ mentor }: { mentor: MentorProfile }) {
  const tone = cardTones[mentor.tone ?? "blue"];

  return (
    <article className={cn("min-h-[214px] rounded-xl px-4 pb-5 pt-24 text-center", tone)}>
      <div
        aria-hidden="true"
        className={cn(
          "absolute left-1/2 top-0 grid size-[132px] -translate-x-1/2 place-items-center overflow-hidden rounded-full border-[6px] border-surface text-3xl font-semibold",
          tone,
        )}
      >
        {mentor.portrait ? (
          <Image src={mentor.portrait} alt="" fill unoptimized className="object-cover" />
        ) : (
          mentor.initials ?? <UserRound className="size-10" />
        )}
      </div>
      <h3 className="text-lg/6 font-semibold text-foreground">{mentor.name}</h3>
      <p className="mt-1 text-base/5 text-muted-foreground">{mentor.role}</p>
      {mentor.profileHref && (
        <Link
          href={mentor.profileHref}
          aria-label={`View profile for ${mentor.name}`}
          className="mt-4 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-primary-hover underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          View profile <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      )}
      {mentor.sample && (
        <p className="mt-4 text-xs/4 font-medium">Sample profile</p>
      )}
      {Boolean(mentor.links?.length) && (
        <ul className="mt-4 flex flex-wrap justify-center gap-x-3 gap-y-1">
          {mentor.links?.map(({ label, href }) => (
            <li key={href}>
              <a
                href={href}
                aria-label={`${mentor.name} on ${label}`}
                className="rounded-sm text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

/** Scrollable mentor profiles for a homepage section or a smaller panel. */
export function MentorList({ mentors, label = "Mentor profiles" }: {
  mentors: readonly MentorProfile[];
  label?: string;
}) {
  const listId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  function syncEdges() {
    const list = listRef.current;
    if (!list) return;

    setCanGoBack(list.scrollLeft > 1);
    setCanGoForward(list.scrollWidth - list.clientWidth - list.scrollLeft > 1);
  }

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const observer = new ResizeObserver(syncEdges);
    observer.observe(list);
    return () => observer.disconnect();
  }, [mentors.length]);

  function move(direction: -1 | 1) {
    const list = listRef.current;
    const first = list?.children[0];
    const second = list?.children[1];
    if (!list || !first || !second) return;

    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: step * direction, behavior: reducedMotion ? "instant" : "smooth" });
  }

  if (mentors.length === 0) return null;

  const showControls = canGoBack || canGoForward;
  const controlClass =
    "absolute top-[171px] z-10 grid size-8 -translate-y-1/2 place-items-center rounded-lg bg-primary text-white transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-default disabled:bg-surface disabled:text-muted-foreground";

  return (
    <div className="relative min-w-0">
      <ul
        id={listId}
        ref={listRef}
        aria-label={label}
        role="list"
        onScroll={syncEdges}
        className="grid auto-cols-[min(224px,100%)] grid-flow-col gap-6 overflow-x-auto overscroll-x-contain snap-x snap-mandatory [scrollbar-width:none]"
      >
        {mentors.map((mentor) => (
          <li key={mentor.id} className="relative grid snap-start pt-16">
            <MentorCard mentor={mentor} />
          </li>
        ))}
      </ul>
      {showControls && (
        <>
          <button
            type="button"
            aria-label="Previous mentor"
            aria-controls={listId}
            disabled={!canGoBack}
            onClick={() => move(-1)}
            className={cn(controlClass, "left-0 -translate-x-1/2")}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label="Next mentor"
            aria-controls={listId}
            disabled={!canGoForward}
            onClick={() => move(1)}
            className={cn(controlClass, "right-0 translate-x-1/2")}
          >
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </>
      )}
    </div>
  );
}
