import Image from "next/image";
import { Minus, Plus } from "lucide-react";
import { Container } from "@/components/ui/Container";

const questions = [
  {
    question: "Do I need to pay for each course separately?",
    answer:
      "Some courses are available for free, while others are paid. Paid courses can be purchased individually, and once enrolled, you’ll get full access to that course.",
  },
  {
    question: "Can I access courses anytime after enrolling?",
    answer:
      "You can study at your own pace while your course access is active. Check your enrollment details for how long you’ll have access.",
  },
  {
    question: "Are the courses suitable for beginners?",
    answer:
      "Yes. The courses use structured lessons and step-by-step examples to help you build a foundation before moving on to more advanced topics.",
  },
  {
    question: "How can I get help if I face any issues?",
    answer:
      "Contact the Audited team with the course name and a description of what went wrong. Include any error message you saw so the team can help.",
  },
  {
    question: "Will I get a certificate after completing a course?",
    answer:
      "Certificate availability depends on the course. Check the course details before enrolling if you need a certificate of completion.",
  },
];

/** Course FAQs with the first answer expanded by default. */
export function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="scroll-mt-16 bg-background"
    >
      <Container className="grid items-start gap-8 py-12 md:py-16 lg:grid-cols-2 lg:gap-14 lg:py-24">
        <div className="grid min-w-0 gap-8">
          <div className="grid gap-1">
            <p className="text-sm/5 font-medium text-primary">FAQ</p>
            <h2 id="faq-heading" className="text-3xl font-semibold sm:text-4xl/10">
              Looking for answers?
            </h2>
          </div>

          <div className="grid gap-3">
            {questions.map(({ question, answer }, index) => (
              <details
                key={question}
                name="homepage-faq"
                open={index === 0}
                className="group rounded-lg open:bg-surface open:shadow-[0_1px_2px_rgb(0_0_0/0.1),0_4px_8px_rgb(0_0_0/0.08)]"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-lg px-4 py-4 text-base/6 font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:px-5 [&::-webkit-details-marker]:hidden">
                  {question}
                  <span aria-hidden="true" className="shrink-0 text-muted-foreground">
                    <Plus className="size-4 group-open:hidden" />
                    <Minus className="hidden size-4 group-open:block" />
                  </span>
                </summary>
                <p className="px-4 pb-4 text-base/6 text-muted-foreground sm:px-5">
                  {answer}
                </p>
              </details>
            ))}
          </div>
        </div>

        <Image
          src="/images/faq-student.webp"
          alt="Student using a laptop while sitting in an armchair"
          width={1160}
          height={1036}
          sizes="(min-width: 1280px) 580px, (min-width: 1024px) 50vw, 100vw"
          className="aspect-[580/518] min-h-[262px] w-full rounded-xl object-cover lg:h-[518px]"
        />
      </Container>
    </section>
  );
}
