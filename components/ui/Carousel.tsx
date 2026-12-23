"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const autoplayDelay = 5000;

type CarouselProps<T> = {
  id: string;
  label: string;
  itemLabel: string;
  items: readonly T[];
  getLabel: (item: T) => string;
  expanded: boolean;
  children: (item: T) => ReactNode;
};

function trackPosition(index: number) {
  return `translateX(calc(var(--carousel-step) * ${-index}))`;
}

/** Responsive, looping carousel with an expanded grid view. */
export function Carousel<T>({
  id,
  label,
  itemLabel,
  items,
  getLabel,
  expanded,
  children,
}: CarouselProps<T>) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const [active, setActive] = useState(0);
  const [columns, setColumns] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const [moving, setMoving] = useState(false);

  function moveTo(target: number) {
    const track = trackRef.current;
    if (!track || target === active) return;

    animationRef.current?.cancel();
    if (!reducedMotion) {
      const distance = (target - active + items.length) % items.length;
      const animation = track.animate(
        [
          { transform: trackPosition(active) },
          { transform: trackPosition(active + distance) },
        ],
        { duration: 450, easing: "ease-in-out" },
      );
      animation.onfinish = animation.oncancel = () => {
        if (animationRef.current === animation) {
          animationRef.current = null;
          setMoving(false);
        }
      };
      animationRef.current = animation;
      setMoving(true);
    }
    setActive(target);
  }

  const advance = useEffectEvent(() => moveTo((active + 1) % items.length));

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");
    const tablet = window.matchMedia("(min-width: 40rem)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateColumns = () => setColumns(desktop.matches ? 3 : tablet.matches ? 2 : 1);
    const updateMotion = () => {
      if (motion.matches) animationRef.current?.cancel();
      setReducedMotion(motion.matches);
    };

    updateColumns();
    updateMotion();
    desktop.addEventListener("change", updateColumns);
    tablet.addEventListener("change", updateColumns);
    motion.addEventListener("change", updateMotion);
    return () => {
      desktop.removeEventListener("change", updateColumns);
      tablet.removeEventListener("change", updateColumns);
      motion.removeEventListener("change", updateMotion);
      if (animationRef.current) {
        animationRef.current.oncancel = null;
        animationRef.current.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (!visible || paused || hovered || focused || expanded || reducedMotion || items.length < 2) return;

    const timer = window.setTimeout(advance, autoplayDelay);
    return () => window.clearTimeout(timer);
  }, [active, expanded, focused, hovered, items.length, paused, reducedMotion, visible]);

  useEffect(() => {
    if (expanded) animationRef.current?.cancel();
  }, [expanded]);

  // Repeated cards keep the full row visible during a forward jump across the loop boundary.
  const slides = expanded || items.length < 2 ? items : [...items, ...items, ...items.slice(0, 1)];

  return (
    <div
      role="region"
      aria-label={label}
      aria-roledescription={expanded ? undefined : "carousel"}
      className="min-w-0"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div id={id} ref={viewportRef} className={expanded ? undefined : "overflow-hidden"}>
        <div
          ref={trackRef}
          className={cn(
            "grid gap-6",
            expanded
              ? "sm:grid-cols-2 lg:grid-cols-3"
              : "grid-flow-col auto-cols-[100%] [--carousel-step:calc(100%_+_1.5rem)] sm:auto-cols-[calc((100%_-_1.5rem)/2)] sm:[--carousel-step:calc((100%_+_1.5rem)/2)] lg:auto-cols-[calc((100%_-_3rem)/3)] lg:[--carousel-step:calc((100%_+_1.5rem)/3)]",
          )}
          style={expanded ? undefined : { transform: trackPosition(active) }}
        >
          {slides.map((item, index) => (
            <div
              key={index}
              inert={!expanded && (moving || index < active || index >= active + columns)}
              className="grid min-w-0"
            >
              {children(item)}
            </div>
          ))}
        </div>
      </div>

      {!expanded && items.length > 1 && (
        <div className="flex h-7.5 items-end justify-center">
          <div className="relative top-[9px] flex">
            <div role="group" aria-label={`Choose a ${itemLabel}`} className="flex">
              {items.map((item, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Show ${getLabel(item)}`}
                  aria-pressed={index === active}
                  onClick={() => moveTo(index)}
                  className="grid size-6 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <span className={cn("h-1.5 rounded-full", index === active ? "w-4 bg-primary" : "w-2.5 bg-[#e2eaf7]")} />
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-label={paused ? `Play ${itemLabel}s` : `Pause ${itemLabel}s`}
              onClick={() => setPaused(!paused)}
              className="absolute left-full ml-2 grid size-6 cursor-pointer place-items-center rounded-full text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary motion-reduce:hidden"
            >
              {paused ? <Play aria-hidden="true" className="size-3.5" /> : <Pause aria-hidden="true" className="size-3.5" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
