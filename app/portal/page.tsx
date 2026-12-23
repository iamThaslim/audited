import Link from "next/link";
import { ArrowRight, Briefcase, ClipboardCheck } from "lucide-react";
import { getCollections } from "@/lib/db";

export default async function PortalHomePage() {
  const { papers } = await getCollections();
  const paper = await papers.findOne({ code: "AA-M27" });

  const eyebrow = paper?.eyebrow || "ACCA AUDIT & ASSURANCE (AA)";
  const title = paper?.title || "AA March 2027 Exam session";
  const description =
    paper?.description ||
    "Choose how you want to prepare. Everything is arranged chapter by chapter, with notes and exam-style practice.";

  return (
    <div className="space-y-8">
      {/* Blue Hero Banner matching Screenshot 1 */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#2838a8] via-[#3449c7] to-[#5648d2] p-8 text-white shadow-lg sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 right-16 h-44 w-44 rounded-full bg-white/10"
        />
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-200">
          {eyebrow}
        </p>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-blue-100 sm:text-base">
          {description}
        </p>
      </section>

      {/* 2 Primary Choice Cards */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Link
          href="/portal/exam"
          className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-10 text-primary">
              <ClipboardCheck className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground">
              Exam training
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Tutor sessions and revision sessions for the AA exam.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
            <span>Open</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>

        <Link
          href="/portal/coming-soon?feature=Job+training"
          className="group relative flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md"
        >
          <span className="absolute right-6 top-6 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            Coming soon
          </span>
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
              <Briefcase className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground">
              Job training
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Practical audit skills for your first role.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-600">
            <span>Open</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </section>
    </div>
  );
}
