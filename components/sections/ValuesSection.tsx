"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  ArrowRight,
  BarChart3,
  ListChecks,
  Trophy,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { FadeUp } from "@/components/motion/MotionPrimitives";
import { VALUES_CONTENT, type ValueCardItem } from "@/data/site";

function ValueIcon({ icon }: { icon: ValueCardItem["icon"] }) {
  const iconClass = "h-5 w-5 text-primary";
  switch (icon) {
    case "checklist":
      return <ListChecks className={iconClass} strokeWidth={2.2} />;
    case "growth":
      return <BarChart3 className={iconClass} strokeWidth={2.2} />;
    case "users":
      return <Users className={iconClass} strokeWidth={2.2} />;
    case "trophy":
      return <Trophy className={iconClass} strokeWidth={2.2} />;
  }
}

interface StackingValueCardProps {
  card: ValueCardItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
  enableStackScale: boolean;
}

function StackingValueCard({
  card,
  index,
  total,
  progress,
  enableStackScale,
}: StackingValueCardProps) {
  const targetScale = 1 - (total - 1 - index) * 0.03;
  const rangeStart = index / total;
  const scale = useTransform(progress, [rangeStart, 1], [1, targetScale]);

  return (
    <motion.article
      style={{
        top: `${112 + index * 16}px`,
        scale: enableStackScale ? scale : 1,
        transformOrigin: "top center",
        zIndex: index + 1,
      }}
      className="w-full rounded-xl border border-border/80 bg-[#f4f6fb] p-7 shadow-xs transition-shadow sm:p-8 lg:sticky lg:min-h-[280px]"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#dde8fd]">
        <ValueIcon icon={card.icon} />
      </div>

      <h3 className="mt-7 text-xl font-semibold leading-snug tracking-tight text-foreground sm:text-[22px]">
        {card.number} {card.title}
      </h3>

      <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
        {card.description}
      </p>
    </motion.article>
  );
}

export function ValuesSection() {
  const cardsContainerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: cardsContainerRef,
    offset: ["start 120px", "end end"],
  });

  const enableStackScale = isDesktop && !prefersReducedMotion;

  return (
    <section
      id="about"
      aria-label="Platform values"
      className="w-full bg-background"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        <Container className="py-16 lg:py-24">
          <div className="flex w-full max-w-[1216px] flex-col items-start justify-between gap-12 lg:flex-row lg:gap-16">
            {/* Left Side: Sticky Block Heading (576px, min-h 264px, gap 16px) */}
            <div className="flex w-full shrink-0 flex-col items-start gap-4 lg:sticky lg:top-28 lg:min-h-[264px] lg:w-[576px]">
              <FadeUp delay={0.04}>
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                  {VALUES_CONTENT.eyebrow}
                </span>
              </FadeUp>

              <FadeUp delay={0.1}>
                <h2 className="text-3xl font-semibold leading-[1.18] tracking-tight text-foreground sm:text-4xl">
                  {VALUES_CONTENT.heading}
                </h2>
              </FadeUp>

              <FadeUp delay={0.16}>
                <p className="text-base font-normal leading-7 text-muted-foreground sm:text-lg">
                  {VALUES_CONTENT.description}
                </p>
              </FadeUp>

              <FadeUp delay={0.22} className="pt-1">
                <Button href={VALUES_CONTENT.cta.href} size="md">
                  <span>{VALUES_CONTENT.cta.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </FadeUp>
            </div>

            {/* Right Side: 4 Stacking Value Cards (576px, 44px gap on desktop) */}
            <div
              ref={cardsContainerRef}
              className="flex w-full flex-col gap-6 lg:w-[576px] lg:gap-11"
            >
              {VALUES_CONTENT.cards.map((card, index) => (
                <StackingValueCard
                  key={card.id}
                  card={card}
                  index={index}
                  total={VALUES_CONTENT.cards.length}
                  progress={scrollYProgress}
                  enableStackScale={enableStackScale}
                />
              ))}
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
