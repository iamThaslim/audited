import { Container } from "@/components/ui/Container";
import { MentorList } from "@/components/ui/MentorList";
import { HOMEPAGE_MENTORS } from "@/data/mentors";

export function MentorsSection() {
  return (
    <section id="mentors" aria-labelledby="mentors-heading" className="scroll-mt-16 bg-background">
      <Container className="grid grid-cols-1 gap-6 py-12 md:py-16 lg:gap-9 lg:py-24">
        <header className="flex flex-col gap-4 lg:min-h-36">
          <p className="text-sm/4 font-medium text-primary">INSTRUCTORS</p>
          <h2 id="mentors-heading" className="text-3xl font-semibold sm:text-4xl/10">
            Meet our mentors
          </h2>
          <p className="max-w-[680px] text-lg/7 text-muted-foreground sm:text-xl/7">
            Get to know the people behind our ACCA coaching, practical audit training,
            and exam preparation.
          </p>
        </header>
        <MentorList mentors={HOMEPAGE_MENTORS} />
      </Container>
    </section>
  );
}
