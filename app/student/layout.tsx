import { Suspense, type ReactNode } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Container } from "@/components/ui/Container";
import { StudySession } from "@/components/study/client";
import { StudentSidebar } from "./StudentSidebar";

export default function StudentLayout({ children }: { children: ReactNode }) {
  return <>
    <Navbar studentPortal />
    <main className="flex-1 bg-background">
      <Container className="py-10 lg:py-16">
        <StudySession role="student">
          <div className="grid items-start gap-6 lg:grid-cols-[235px_minmax(0,1fr)]">
            <StudentSidebar />
            <div className="min-w-0"><Suspense fallback={<p>Loading…</p>}>{children}</Suspense></div>
          </div>
        </StudySession>
      </Container>
    </main>
    <Footer />
  </>;
}
