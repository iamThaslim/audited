import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentSessionUser } from "@/lib/auth";
import { PortalHeader } from "@/components/portal/PortalHeader";

async function PortalAuthGuard({ children }: { children: ReactNode }) {
  const user = await getCurrentSessionUser();
  if (!user) {
    redirect("/login");
  }
  if (user.role === "MENTOR") redirect("/mentor");

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f7fc]">
      <PortalHeader
        userName={user.name}
        username={user.username}
        role={user.role}
      />
      <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}

export default function PortalLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f5f7fc] text-sm text-muted-foreground">
          Loading portal...
        </div>
      }
    >
      <PortalAuthGuard>{children}</PortalAuthGuard>
    </Suspense>
  );
}
