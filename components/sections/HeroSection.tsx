"use client";

import Image from "next/image";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { FadeUp, SpinSlow } from "@/components/motion/MotionPrimitives";
import { HERO_CONTENT, type HeroFeatureCard } from "@/data/site";

const svgZoomVariants = {
  rest: { scale: 1 },
  hover: { scale: 1.12 },
};

const svgZoomTransition = {
  type: "spring" as const,
  stiffness: 280,
  damping: 22,
};

function CardVisual({ kind }: { kind: HeroFeatureCard["kind"] }) {
  if (kind === "pace") {
    return (
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 96 96"
        fill="none"
        variants={svgZoomVariants}
        transition={svgZoomTransition}
        style={{ transformOrigin: "bottom right" }}
        className="pointer-events-none absolute -bottom-1 right-2 h-[89px] w-[89px] text-muted-foreground"
      >
        {/* High-five spark lines */}
        <path
          d="M42 15L39 23M50 12V21M58 15L61 23M31 23L35 28"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Left raised hand */}
        <path
          d="M17 94C19 80 22 68 23 59C23 51 22 43 24 39C25.5 36 28.5 36.5 29 40L30 53M30 49V35C30 32 33.5 31.5 34.5 34.5L35.5 52M35.5 48V34C35.5 31 39 31 40 34L41 54M41 50C41 46 44.5 45.5 45.5 49.5L46 65C46 72 41 80 39 94"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right raised hand */}
        <path
          d="M83 94C81 80 78 68 77 59C77 51 78 43 76 39C74.5 36 71.5 36.5 71 40L70 53M70 49V35C70 32 66.5 31.5 65.5 34.5L64.5 52M64.5 48V34C64.5 31 61 31 60 34L59 54M59 50C59 46 55.5 45.5 54.5 49.5L54 65C54 72 59 80 61 94"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </motion.svg>
    );
  }

  if (kind === "mentor") {
    return (
      <>
        {/* Concentric target arcs behind portrait */}
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 170 140"
          fill="none"
          variants={svgZoomVariants}
          transition={svgZoomTransition}
          style={{ transformOrigin: "bottom right" }}
          className="pointer-events-none absolute bottom-0 right-0 z-0 h-[132px] w-[165px] text-muted-foreground/75"
        >
          <circle cx="112" cy="112" r="48" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="112" cy="112" r="68" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="112" cy="112" r="88" stroke="currentColor" strokeWidth="1.4" />
        </motion.svg>
        <div className="pointer-events-none absolute bottom-0 right-1 z-10 h-[132px] w-[124px]">
          {/* <Image
            src="/images/hero-student-card.jpg"
            alt="ACCA student learning"
            fill
            sizes="124px"
            className="object-cover object-top mix-blend-multiply"
          /> */}
        </div>
      </>
    );
  }

  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 98 96"
      fill="none"
      variants={svgZoomVariants}
      transition={svgZoomTransition}
      style={{ transformOrigin: "bottom right" }}
      className="pointer-events-none absolute -bottom-1 right-2 h-[90px] w-[92px] text-muted-foreground"
    >
      {/* Reading glasses */}
      <path
        d="M27 39C26 32 29 21 34 18C37 16.5 39 19 39 22"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M64 33C64 26 67 16 72 14C75 13 77 15.5 76 18.5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="38" cy="41" r="10.5" stroke="currentColor" strokeWidth="3.2" />
      <circle cx="67" cy="36" r="10.5" stroke="currentColor" strokeWidth="3.2" />
      <path
        d="M48.5 39C50.5 36.5 54.5 36 56.5 37.5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Open book */}
      <path
        d="M18 93L27 65C36 62 47 64 53 71C59 63 70 60 80 62L88 89C76 87 63 89 54 94C44 90 31 90 18 93Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M53 71L54 94"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M14 94L21 71M92 92L84 68"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </motion.svg>
  );
}

export function HeroSection() {
  return (
    <section className="w-full max-w-[1440px] mx-auto lg:min-h-[676px]">
      <Container className="flex flex-col items-center justify-between gap-10 py-12 sm:py-16 lg:min-h-[676px] lg:flex-row lg:items-stretch lg:gap-12 lg:py-24">
        {/* Hero Left Side (~688px, min-h 484px, justify-between, py-4) */}
        <div className="flex w-full min-w-0 flex-col justify-between gap-8 py-4 lg:min-h-[484px] lg:max-w-[688px]">
          <div className="flex flex-col gap-4 lg:min-h-[232px]">
            <FadeUp delay={0.06}>
              <h1 className="text-3xl font-semibold leading-10 tracking-normal text-foreground sm:text-4xl">
                {HERO_CONTENT.headline}
              </h1>
            </FadeUp>

            <FadeUp delay={0.12}>
              <p className="text-base font-normal leading-7 tracking-normal text-muted-foreground sm:text-lg">
                {HERO_CONTENT.description}
              </p>
            </FadeUp>

            <FadeUp delay={0.18}>
              <div className="flex flex-wrap items-center gap-3">
                <Button href={HERO_CONTENT.primaryCta.href} size="md">
                  <span>{HERO_CONTENT.primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  href={HERO_CONTENT.secondaryCta.href}
                  variant="outline"
                  size="md"
                >
                  {HERO_CONTENT.secondaryCta.label}
                </Button>
              </div>
            </FadeUp>
          </div>

          {/* Frame 13: 3 Feature Cards (~688px x 156px, gap 12px) */}
          <FadeUp delay={0.26}>
            <div className="grid w-full max-w-[709px] grid-cols-1 gap-3 sm:grid-cols-3">
              {HERO_CONTENT.featureCards.map((card) => (
                <motion.div
                  key={card.id}
                  initial="rest"
                  whileHover="hover"
                  className="relative h-[156px] overflow-hidden rounded-md bg-theme-muted p-3 transition-colors hover:bg-[#f2f4f8]"
                >
                  <h2
                    className={
                      card.kind === "mentor"
                        ? "relative z-20 max-w-[116px] text-xl font-medium leading-7 tracking-normal text-muted-foreground"
                        : "relative z-20 text-xl font-medium leading-7 tracking-normal text-muted-foreground"
                    }
                  >
                    {card.title}
                  </h2>
                  <CardVisual kind={card.kind} />
                </motion.div>
              ))}
            </div>
          </FadeUp>
        </div>

        {/* Group 36586: Hero Right Side (~479.9px x 484px, border-color #3981F61A) */}
        <FadeUp
          delay={0.18}
          className="relative mx-auto aspect-[480/484] w-full max-w-[480px] shrink-0 lg:mx-0 lg:h-[484px] lg:w-[480px]"
        >
          {/* Subtract: 462.94 x 468.25, #3981F699 background, 30% doodle pattern, circular bottom-right cutout */}
          <div
            className="relative h-[96.75%] w-[96.47%] overflow-hidden rounded-2xl border border-primary-10 bg-[#3981F6]/60"
            style={{
              WebkitMaskImage:
                "radial-gradient(circle 66px at calc(100% - 40px) calc(100% - 42px), transparent 98.5%, black 100%)",
              maskImage:
                "radial-gradient(circle 66px at calc(100% - 40px) calc(100% - 42px), transparent 98.5%, black 100%)",
            }}
          >
            {/* 30% Opacity Education & Finance Doodle Pattern */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
              viewBox="0 0 463 468"
              fill="none"
            >
              {/* Top-left 2+2 board & globe */}
              <rect x="44" y="42" width="54" height="32" rx="4" stroke="white" strokeWidth="1.8" transform="rotate(-10 44 42)" />
              <text x="53" y="63" fill="white" fontSize="13" fontWeight="700" transform="rotate(-10 53 63)">2+2</text>
              <circle cx="26" cy="108" r="24" stroke="white" strokeWidth="1.6" />
              <ellipse cx="26" cy="108" rx="11" ry="24" stroke="white" strokeWidth="1.4" />
              <path d="M2 108H50M6 94H46M6 122H46" stroke="white" strokeWidth="1.4" />
              <rect x="52" y="138" width="38" height="28" rx="4" stroke="white" strokeWidth="1.6" />
              <path d="M52 146H90" stroke="white" strokeWidth="1.4" />

              {/* Top-center bar chart, compass, calculator & pencil */}
              <path d="M172 34H224M182 34V16M196 34V10M210 34V20" stroke="white" strokeWidth="2.4" strokeLinecap="round" />
              <circle cx="272" cy="36" r="14" stroke="white" strokeWidth="1.6" />
              <path d="M262 62L272 36L282 62" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="314" y="10" width="46" height="58" rx="6" stroke="white" strokeWidth="1.8" transform="rotate(14 314 10)" />
              <path d="M322 24H348M320 36H328M334 36H342M318 48H326M332 48H340" stroke="white" strokeWidth="1.8" strokeLinecap="round" transform="rotate(14 320 24)" />
              <path d="M402 18L428 58L418 65L392 25Z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" />

              {/* Right-side rising chart, gears & hourglass */}
              <path d="M342 126L354 114L368 118L392 86" stroke="white" strokeWidth="2" strokeLinecap="round" />
              <rect x="344" y="128" width="10" height="18" rx="2" fill="white" fillOpacity="0.45" />
              <rect x="360" y="118" width="10" height="28" rx="2" fill="white" fillOpacity="0.45" />
              <rect x="376" y="104" width="10" height="42" rx="2" fill="white" fillOpacity="0.45" />
              <circle cx="386" cy="186" r="20" stroke="white" strokeWidth="2" strokeDasharray="6 4" />
              <circle cx="386" cy="186" r="9" stroke="white" strokeWidth="1.8" />
              <path d="M294 156H332L313 184L332 212H294L313 184L294 156Z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" />

              {/* Left-side graduation cap, flask, ruler & pie */}
              <path d="M110 158L142 142L174 158L142 174L110 158Z" stroke="white" strokeWidth="1.8" />
              <path d="M122 166V184C122 184 132 192 142 192C152 192 162 184 162 184V166" stroke="white" strokeWidth="1.6" />
              <path d="M12 228L46 276C50 282 46 290 38 290H12" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M62 246C72 256 72 276 62 288M82 246C72 256 72 276 82 288M64 260H80M64 274H80" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M10 342L58 390H10V342Z" stroke="white" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M22 368V378H32" stroke="white" strokeWidth="1.4" />
              <circle cx="44" cy="436" r="24" stroke="white" strokeWidth="1.8" />
              <path d="M44 412V436H68" stroke="white" strokeWidth="1.6" />

              {/* Bottom-right key, microscope/book & 2+2 */}
              <circle cx="394" cy="242" r="12" stroke="white" strokeWidth="1.8" />
              <path d="M385 251L366 270M372 264L378 270" stroke="white" strokeWidth="1.8" strokeLinecap="round" />
              <rect x="336" y="294" width="38" height="22" rx="4" stroke="white" strokeWidth="1.6" transform="rotate(-14 336 294)" />
              <text x="342" y="311" fill="white" fontSize="11" fontWeight="700" transform="rotate(-14 342 311)">2+2</text>
              <circle cx="424" cy="340" r="16" stroke="white" strokeWidth="1.8" />
              <path d="M424 328V340" stroke="white" strokeWidth="2" strokeLinecap="round" />
            </svg>

            {/* Young Smiling Model / Educator Cutout (left: ~4.3%, top: ~3.5%, w: ~88.9%, h: ~96.5%) */}
            <div className="pointer-events-none absolute left-[4.3%] top-[3.5%] h-[96.5%] w-[88.9%]">
              <Image
                src="/images/hero-educator-cutout.png"
                alt="ACCA Educator holding a tablet"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 412px"
                className="object-contain object-bottom"
              />
            </div>
          </div>

          {/* Circle Float: Stationary 114.74px circle at bottom-right; ONLY curve text rotates */}
          <a
            href="#papers"
            aria-label="Explore more ACCA papers"
            className="group absolute bottom-0 right-0 z-20 flex h-[23.7%] w-[23.9%] min-h-[92px] min-w-[92px] max-h-[115px] max-w-[115px] items-center justify-center rounded-full border-[0.6px] border-primary-10 bg-surface shadow-sm transition-shadow hover:shadow-md"
          >
            {/* Curve Text (103.88 x 103.88, #6C727E) — only this rotates */}
            <SpinSlow duration={18} className="absolute inset-[4.7%]">
              <svg viewBox="0 0 104 104" className="h-full w-full">
                <defs>
                  <path
                    id="heroCircleTextPath"
                    d="M 52, 52 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
                  />
                </defs>
                <text className="fill-muted-foreground text-[8.4px] font-medium tracking-[0.08em]">
                  <textPath href="#heroCircleTextPath" textLength="236">
                    {HERO_CONTENT.floatingBadgeText}
                  </textPath>
                </text>
              </svg>
            </SpinSlow>

            {/* Stationary Center Blue Circle with Graduation + Open Book Icon */}
            <span className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
              <GraduationCap className="absolute -translate-y-1.5 h-3.5 w-3.5" strokeWidth={2.2} />
              <BookOpen className="translate-y-1.5 h-4 w-4" strokeWidth={2.2} />
            </span>
          </a>
        </FadeUp>
      </Container>
    </section>
  );
}
