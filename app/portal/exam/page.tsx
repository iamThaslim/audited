import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarCheck, MonitorPlay, RefreshCw } from "lucide-react";
import { plannerStore } from "@/lib/planner-store";
import { paperCode } from "@/lib/portal-chapters";
import { getCurrentSessionUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import { PortalBreadcrumbs } from "@/components/portal/PortalHeader";

export default async function ExamTrainingPage() {
  const user = await getCurrentSessionUser();
  if (!user || user.role === "MENTOR") notFound();
  const { plans } = await plannerStore();
  const planner = await plans.findOne({ _id: paperCode }, { projection: { "published.description": 1 } });
  return (
    <div>
      <PortalBreadcrumbs
        items={[
          { label: "Home", href: "/portal" },
          { label: "Exam training" },
        ]}
      />

      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Exam training
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Select the type of session.
          </p>
        </div>
        <Link
          href="/portal"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </Link>
      </div>

      <div className={"grid grid-cols-1 gap-6 md:grid-cols-2 " + (planner?.published ? "lg:grid-cols-3" : "")}>
        <Link
          href="/portal/tutor"
          className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
        >
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-10 text-primary">
              <MonitorPlay className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground">
              Tutor session
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Chapter-wise notes and practice questions, in the order of the
              class.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
            <span>Open</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>

        {planner?.published && (
          <Link href="/portal/planner"
            className="group flex flex-col justify-between rounded-2xl border border-emerald-500 bg-surface p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md">
            <div>
              <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <CalendarCheck className="size-6" />
              </div>
              <h2 className="mt-5 text-xl font-bold tracking-tight">Study break planner</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{planner.published.description}</p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
              Open <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        )}
        <Link
          href="/portal/coming-soon?feature=Revision+session"
          className="group relative flex flex-col justify-between rounded-2xl border border-border bg-surface p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:border-purple-300 hover:shadow-md"
        >
          <span className="absolute right-6 top-6 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            Coming soon
          </span>
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <RefreshCw className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground">
              Revision session
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Final revision before the exam.
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-purple-600">
            <span>Open</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </div>
    </div>
  );
}
