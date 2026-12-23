"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SignOut, useStudyUser } from "@/components/study/client";

const entries = [{ title: "My Papers", path: "/student" }, { title: "My Progress", path: "/student/progress" }, { title: "Profile", path: "/student/profile" }];

export function StudentSidebar() {
  const user = useStudyUser();
  const pathname = usePathname();
  return <aside className="grid gap-3 rounded-xl border border-border bg-surface p-4">
    <div className="hidden min-w-0 lg:block"><p className="font-semibold">{user.name}</p><p className="break-all text-xs text-muted-foreground">{user.email}</p></div>
    <nav aria-label="Student portal" className="flex flex-wrap gap-1 lg:grid">
      {entries.map(item => <Link key={item.path} href={item.path}
        aria-current={pathname === item.path ? "page" : undefined}
        className="rounded-lg px-3 py-2 text-sm hover:bg-surface-muted aria-[current=page]:bg-primary-10 aria-[current=page]:text-primary-hover">{item.title}</Link>)}
    </nav>
    <div className="hidden lg:block"><SignOut /></div>
  </aside>;
}
