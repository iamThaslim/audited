"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, LogOut, ShieldCheck } from "lucide-react";
import type { UserRole } from "@/types/lms";

export function PortalHeader({
  userName,
  username,
  role,
  paperTitle = "AA March 2027 Exam session",
}: {
  userName: string;
  username: string;
  role: UserRole;
  paperTitle?: string;
}) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-surface/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link href={role === "MENTOR" ? "/mentor" : "/portal"} className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold tracking-tight text-foreground">
              Audit<span className="text-primary">Ed</span>
            </span>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              BY SHB
            </span>
          </Link>
          <span className="hidden h-4 w-px bg-border sm:inline-block" />
          <span className="hidden text-sm font-medium text-foreground sm:inline-block">
            {paperTitle}
          </span>
        </div>

        <div className="flex items-center gap-3">
          {role === "ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-md border border-primary/25 bg-primary-10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin Panel</span>
            </Link>
          )}

          <div className="hidden text-right sm:block">
            <p className="text-xs font-semibold text-foreground">{userName}</p>
            <p className="font-mono text-[10px] text-muted-foreground">
              {username}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function PortalBreadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-muted-foreground"
    >
      {items.map((item, idx) => (
        <span key={item.label} className="inline-flex items-center gap-1.5">
          {idx > 0 && <ChevronRight className="h-3.5 w-3.5 opacity-60" />}
          {item.href ? (
            <Link
              href={item.href}
              className="transition-colors hover:text-primary"
            >
              {item.label}
            </Link>
          ) : (
            <span className="font-semibold text-foreground">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
