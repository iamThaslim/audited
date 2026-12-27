import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

async function AdminAuthGate() {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role === "MENTOR") redirect("/mentor");
  if (user.role !== "ADMIN") {
    redirect("/portal");
  }

  return (
    <AdminDashboardClient adminName={user.name} adminUsername={user.username} />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f5f7fc] text-sm text-muted-foreground">
          Loading admin dashboard...
        </div>
      }
    >
      <AdminAuthGate />
    </Suspense>
  );
}
