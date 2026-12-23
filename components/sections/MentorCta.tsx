import Image from "next/image";
import { ArrowRight, GraduationCap, Sparkle } from "lucide-react";
import { FadeUp } from "@/components/motion/MotionPrimitives";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

function MentorCtaArtwork() {
  const reveal = "motion-reduce:opacity-100! motion-reduce:transform-none!";

  return (
    <div aria-hidden="true" className="relative isolate aspect-[552/384] w-full">
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--primary-10)_1px,transparent_1px),linear-gradient(to_bottom,var(--primary-10)_1px,transparent_1px)] bg-size-[24px_24px] opacity-25 [mask-image:linear-gradient(to_right,transparent,#000)]" />

      <FadeUp className={`absolute left-[25%] top-[13%] h-[38%] w-[28%] overflow-hidden rounded-xl bg-primary ${reveal}`}>
        <Image
          src="/images/hero-educator-cutout.png"
          alt=""
          fill
          sizes="(min-width: 1024px) 155px, 28vw"
          className="object-cover object-[center_24%]"
        />
      </FadeUp>
      <FadeUp delay={0.12} className={`absolute left-[53.5%] top-[27%] h-[38%] w-[28%] overflow-hidden rounded-xl bg-[#dcf2ff] ${reveal}`}>
        <Image
          src="/images/hero-student-card.jpg"
          alt=""
          fill
          sizes="(min-width: 1024px) 155px, 28vw"
          className="object-cover object-[center_27%] mix-blend-multiply"
        />
      </FadeUp>
      <FadeUp delay={0.24} className={`absolute left-[15%] top-[52%] h-[38%] w-[40%] overflow-hidden rounded-xl bg-surface-muted ${reveal}`}>
        <Image
          src="/images/faq-student.webp"
          alt=""
          fill
          sizes="(min-width: 1024px) 221px, 40vw"
          className="-scale-x-100 object-cover object-[center_35%]"
        />
      </FadeUp>

      <FadeUp delay={0.34} yOffset={10} className={`absolute left-[47%] top-[9%] grid aspect-square w-[11%] place-items-center rounded-full border-4 border-background bg-primary text-white ${reveal}`}>
        <GraduationCap className="size-[65%]" />
      </FadeUp>
      <FadeUp delay={0.42} yOffset={10} className={`absolute left-[35%] top-[51%] flex h-[16%] w-[23%] items-center justify-center rounded-full border-4 border-background bg-[#7ed1a0] ${reveal}`}>
        <span className="aspect-square h-[79%] rounded-full border border-foreground/80" />
        <span className="-ml-[14%] aspect-square h-[79%] rounded-full border border-foreground/80" />
        <span className="-ml-[14%] aspect-square h-[79%] rounded-full border border-foreground/80" />
      </FadeUp>

      <FadeUp delay={0.36} yOffset={8} className={`absolute left-[10%] top-[30%] w-[7%] text-amber-600 ${reveal}`}>
        <Sparkle className="h-auto w-full fill-current stroke-none" />
      </FadeUp>
      <FadeUp delay={0.44} yOffset={8} className={`absolute left-[70%] top-[7%] w-[7%] text-red-500 ${reveal}`}>
        <Sparkle className="h-auto w-full fill-current stroke-none" />
      </FadeUp>
      <FadeUp delay={0.52} yOffset={8} className={`absolute left-[67%] top-[71%] w-[7%] text-sky-600 ${reveal}`}>
        <Sparkle className="h-auto w-full fill-current stroke-none" />
      </FadeUp>
    </div>
  );
}

export function MentorCta() {
  return (
    <section aria-labelledby="mentor-cta-heading" className="border-y border-border bg-theme-muted py-12 md:py-16 lg:py-[95px]">
      <Container>
        <div className="grid items-center overflow-hidden rounded-3xl bg-background shadow-sm lg:min-h-96 lg:grid-cols-[minmax(0,600fr)_minmax(0,552fr)] lg:pl-16">
          <div className="grid justify-items-start gap-4 px-6 pt-8 sm:px-10 lg:px-0 lg:py-12">
            <p className="text-sm/5 font-medium uppercase text-primary-hover">Student portal</p>
            <h2 id="mentor-cta-heading" className="text-3xl/9 font-semibold sm:text-4xl/10">Prepare for ACCA with Audited</h2>
            <p className="text-lg/7 text-muted-foreground sm:text-xl/7">
              See how students find their assigned papers, open study materials, and track their
              progress. The demo starts with Audit &amp; Assurance (AA).
            </p>
            <Button href="/student" className="mt-1">
              Try the student demo <ArrowRight aria-hidden="true" className="size-4" />
            </Button>
          </div>
          <MentorCtaArtwork />
        </div>
      </Container>
    </section>
  );
}
