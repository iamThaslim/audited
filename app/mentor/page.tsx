import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/lib/auth";
import { MentorProgress } from "@/components/admin/StudentProgress";
import { PortalHeader } from "@/components/portal/PortalHeader";

async function MentorPageContent() {
  const user = await getCurrentSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "MENTOR") redirect(user.role === "ADMIN" ? "/admin" : "/portal");

  return (
    <div className="min-h-screen bg-[#f5f7fc]">
      <PortalHeader userName={user.name} username={user.username} role={user.role} paperTitle="Mentor" />
      <main className="mx-auto max-w-[1280px] space-y-5 px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Student Progress</h1>
        <MentorProgress />
      </main>
    </div>
  );
}

export default function MentorPage() {
  return (
    <Suspense fallback={<p role="status" className="p-8 text-sm text-muted-foreground">Loading…</p>}>
      <MentorPageContent />
    </Suspense>
  );
}
