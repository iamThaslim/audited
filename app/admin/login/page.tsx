import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { PortalHeading } from "@/components/demo/PortalUi";
import { StudyLogin } from "@/components/study/client";

export const metadata: Metadata = { title: "Tutor Sign In | Audited" };

export default function AdminLoginPage() {
  return <main className="grid min-h-screen place-items-center bg-theme-muted px-4 py-12">
    <section className="grid w-full max-w-[520px] gap-6 rounded-xl bg-surface p-6 shadow-sm">
      <Link href="/" className="mx-auto inline-flex items-center gap-3 text-lg font-semibold"><GraduationCap aria-hidden="true" /> Audited</Link>
      <div className="text-center"><PortalHeading title="Tutor sign in">Sign in to manage materials and review student work.</PortalHeading></div>
      <StudyLogin role="tutor" />
    </section>
  </main>;
}
