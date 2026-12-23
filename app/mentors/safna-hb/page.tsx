import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Award, GraduationCap, PlayCircle } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Container } from "@/components/ui/Container";
import { LEAD_MENTOR } from "@/data/mentors";
import { STATS_ITEMS, TUTOR_ABOUT_CONTENT } from "@/data/site";
import { HOMEPAGE_VIDEOS } from "@/data/videos";

export const metadata: Metadata = {
  title: `${LEAD_MENTOR.name} | Audited`,
  description: "Meet Safna HB, Audited’s ACCA Audit & Assurance tutor and former EY audit professional.",
};

const profileStats = STATS_ITEMS.slice(0, 3);
const interview = HOMEPAGE_VIDEOS.find(video => video.youtubeId === "O9GBxWbBjEw");

const experience = [
  {
    period: "Before 2015",
    title: "Professional experience at EY",
    details: "Built a foundation in audit and assurance through professional work at EY (Ernst & Young).",
  },
  {
    period: "2015",
    title: "Moved into full-time ACCA mentorship",
    details: "Began teaching ACCA full time, connecting syllabus concepts to the work auditors do in practice.",
  },
  {
    period: "Since 2015",
    title: "Classroom coaching and exam preparation",
    details: "Uses case walkthroughs, tutor notes, and exam technique coaching to help students prepare for Audit & Assurance.",
  },
  {
    period: "Today",
    title: "Practical audit training at Audited",
    details: "Pairs classroom teaching with topic-wise study materials and guided audit working papers so students can practise between classes.",
  },
];

const qualifications = [
  { title: "ACCA qualification", details: "Association of Chartered Certified Accountants", icon: Award },
  { title: "Bachelor of Commerce", details: "Mahatma Gandhi University, Kerala", icon: GraduationCap },
];

export default function MentorDetailPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar activePage="/mentors" />
      <main className="flex-1">
        <Container
          as="section"
          className="grid items-start gap-8 py-12 sm:py-16 lg:grid-cols-[minmax(0,380fr)_minmax(0,792fr)] lg:gap-11 lg:py-24"
        >
          <aside aria-label="Mentor links" className="grid gap-5 sm:gap-8">
            <div aria-hidden="true" className="grid aspect-[19/16] w-full max-w-[380px] place-items-center rounded-lg border border-primary/20 bg-linear-to-br from-primary-10 to-surface-muted">
              <span className="grid size-32 place-items-center rounded-full border border-primary/15 bg-surface/75 text-5xl font-semibold text-primary-hover sm:size-36">
                {LEAD_MENTOR.initials}
              </span>
            </div>
            <div className="flex max-w-[380px] flex-wrap gap-2 lg:justify-center">
              <Link href="/mentors" className="inline-flex items-center gap-2 rounded-md bg-surface-muted px-3 py-2 text-sm font-medium text-primary-hover hover:bg-primary-10 focus-visible:outline-2 focus-visible:outline-primary">
                <ArrowLeft aria-hidden="true" className="size-4" />
                All mentors
              </Link>
              {interview && (
                <a
                  href={`https://www.youtube.com/watch?v=${interview.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-surface-muted px-3 py-2 text-sm font-medium text-primary-hover hover:bg-primary-10 focus-visible:outline-2 focus-visible:outline-primary"
                >
                  <PlayCircle aria-hidden="true" className="size-4" />
                  Watch interview <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>
          </aside>

          <div className="grid min-w-0 max-w-[792px] gap-8">
            <header className="grid gap-4">
              <p className="text-sm/4 font-medium uppercase text-primary-hover">Instructor</p>
              <div className="grid gap-2">
                <h1 className="text-3xl/9 font-semibold sm:text-4xl/10">{LEAD_MENTOR.name}</h1>
                <p className="text-lg/7 text-muted-foreground sm:text-xl">{LEAD_MENTOR.role}</p>
              </div>
              <dl className="grid gap-4 rounded-lg bg-theme-muted p-4 sm:min-h-[82px] sm:grid-cols-3 sm:items-center">
                {profileStats.map(({ id, value, suffix, label }) => (
                  <div key={id} className="flex flex-col gap-1">
                    <dt className="text-sm/5 text-muted-foreground">{label}</dt>
                    <dd className="order-first text-2xl/7 font-semibold">{value}{suffix}</dd>
                  </div>
                ))}
              </dl>
            </header>

            <section aria-labelledby="mentor-about" className="grid gap-4">
              <h2 id="mentor-about" className="text-2xl/8 font-semibold">About me</h2>
              {[...TUTOR_ABOUT_CONTENT.paragraphs, TUTOR_ABOUT_CONTENT.storyParagraphs[0]].map(paragraph => (
                <p key={paragraph} className="text-base/6 text-muted-foreground">{paragraph}</p>
              ))}
            </section>

            <section aria-labelledby="mentor-experience" className="grid gap-5">
              <h2 id="mentor-experience" className="text-2xl/8 font-semibold">Experience highlights</h2>
              <ol className="ml-2 grid border-l border-primary/30">
                {experience.map(({ period, title, details }) => (
                  <li key={period} className="relative grid gap-2 pb-8 pl-7 last:pb-0">
                    <span aria-hidden="true" className="absolute top-1.5 left-0 size-3 -translate-x-1/2 rounded-full border-2 border-background bg-primary ring-1 ring-primary/25" />
                    <h3 className="font-medium">{period} — {title}</h3>
                    <p className="text-base/6 text-muted-foreground">{details}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="mentor-qualifications" className="grid gap-4">
              <h2 id="mentor-qualifications" className="text-2xl/8 font-semibold">Qualifications</h2>
              <ul className="grid gap-4 rounded-lg border border-border bg-surface p-5 sm:grid-cols-2">
                {qualifications.map(({ title, details, icon: Icon }) => (
                  <li key={title} className="grid content-start gap-3 rounded-lg bg-surface-muted p-4">
                    <Icon aria-hidden="true" className="size-6 text-primary-hover" />
                    <div className="grid gap-1">
                      <h3 className="font-semibold">{title}</h3>
                      <p className="text-sm/5 text-muted-foreground">{details}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
