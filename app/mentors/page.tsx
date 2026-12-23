import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { MentorCta } from "@/components/sections/MentorCta";
import { MentorsSection } from "@/components/sections/MentorsSection";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import styles from "./MentorHero.module.css";

const heroPhrases = ["ACCA journey", "audit practice", "exam prep"];

export const metadata: Metadata = {
  title: "Mentors | Audited",
  description: "Meet the tutors behind Audited’s ACCA coaching and practical audit training.",
};

function MentorHero() {
  return (
    <section aria-labelledby="mentor-hero-heading" className="bg-background">
      <Container className="grid items-center gap-8 py-8 lg:grid-cols-[minmax(0,698fr)_minmax(0,470fr)] lg:gap-12">
        <div className="grid content-center gap-6">
          <p className="text-sm/5 font-medium uppercase text-primary-hover">ACCA mentorship</p>
          <h1 id="mentor-hero-heading" className="text-4xl font-semibold leading-[1.15] tracking-tight text-foreground sm:text-5xl lg:leading-[1.25]">
            Meet the mentors behind your{" "}
            <span className="sr-only">{heroPhrases[0]}</span>
            <span aria-hidden="true" className="inline-grid max-w-full overflow-hidden bg-primary-10 px-2 ring-1 ring-inset ring-primary/25">
              {heroPhrases.map((phrase) => (
                <span key={phrase} className={styles.phrase}>{phrase}</span>
              ))}
            </span>
          </h1>
          <p className="max-w-[680px] text-lg/7 text-muted-foreground">
            Learn Audit & Assurance with Safna HB, ACCA. Explore how practical audit training,
            paper-specific study materials, and exam practice come together at Audited.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button href="#mentors">
              View mentors <ArrowDown aria-hidden="true" className="size-4" />
            </Button>
            <Button href="/#videos" variant="outline">
              Explore video resources
            </Button>
          </div>
        </div>

        <div aria-hidden="true" className="relative isolate mx-auto aspect-[470/506.46] w-full max-w-[470px]">
          <div className="absolute inset-y-0 left-[8.5%] right-0">
            <div className="absolute right-0 top-[22%] h-[47%] w-[58%] rounded-[2rem] bg-linear-to-br from-primary/55 to-primary" />
            <div className="absolute bottom-0 left-0 h-[49%] w-[65%] rounded-[2rem] bg-linear-to-b from-primary to-primary/25" />
            <div className="absolute bottom-0 right-0 h-[31%] w-[40%] rounded-[1.75rem] bg-linear-to-b from-primary/85 to-primary/10" />
            <div className="absolute inset-0 overflow-hidden rounded-b-[2rem]">
              <Image
                src="/images/hero-educator-cutout.png"
                alt=""
                fill
                sizes="(min-width: 1280px) 430px, (min-width: 1024px) 36vw, (min-width: 520px) 430px, 90vw"
                className="object-contain object-bottom"
              />
            </div>
            <div className="absolute bottom-0 right-0 h-[31%] w-[40%] rounded-tl-[1.75rem] border-l-[8px] border-t-[8px] border-background" />
          </div>
        </div>
      </Container>
    </section>
  );
}

export default function MentorsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar activePage="/mentors" />
      <main className="flex-1">
        <MentorHero />
        <MentorsSection />
        <MentorCta />
      </main>
      <Footer />
    </div>
  );
}
