import Link from "next/link";
import { ArrowLeft, Clock } from "lucide-react";
import { PortalBreadcrumbs } from "@/components/portal/PortalHeader";

export default async function ComingSoonPage({
  searchParams,
}: {
  searchParams: Promise<{ feature?: string }>;
}) {
  const { feature } = await searchParams;
  const label = feature || "This module";

  return (
    <div>
      <PortalBreadcrumbs
        items={[
          { label: "Home", href: "/portal" },
          { label: label },
        ]}
      />

      <div className="rounded-2xl border border-border bg-surface p-10 text-center shadow-xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <Clock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
          {label} — Coming Soon
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          This section is scheduled for upcoming sessions and will be unlocked
          by Ms. Safna HB as the batch progresses.
        </p>
        <Link
          href="/portal"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-primary-hover"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Exam Session</span>
        </Link>
      </div>
    </div>
  );
}
