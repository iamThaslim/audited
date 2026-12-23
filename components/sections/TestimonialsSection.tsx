"use client";

import Image from "next/image";
import { ArrowRight, Quote } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Carousel } from "@/components/ui/Carousel";
import { Container } from "@/components/ui/Container";

type Testimonial = {
  quote: string;
  name: string;
  course: string;
  portrait?: string;
};

const testimonials: Testimonial[] = [
  {
    quote:
      "What I liked most was the practical approach. It wasn’t just theory — every lesson showed how things work in real scenarios. This hands-on experience made the learning process much more engaging.",
    name: "Jessica Bennett",
    course: "MBA – Marketing",
    portrait: "/images/testimonial-jessica.webp",
  },
  {
    quote:
      "The step-by-step examples helped me connect what I was learning to the exercises. I could go back over the tricky parts and try them again until I felt comfortable working through them on my own.",
    name: "Sample learner",
    course: "Example testimonial",
  },
  {
    quote:
      "I enrolled to improve my fundamentals, but the structured lessons and real examples helped me understand concepts much faster than I expected. This approach made learning both engaging and effective.",
    name: "Michael Harris",
    course: "Frontend Development Student",
    portrait: "/images/testimonial-michael.webp",
  },
];

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <figure
      className="flex min-h-[350px] min-w-0 flex-col justify-between gap-6 rounded-xl border border-[#e4e8ef] bg-surface p-6"
    >
      <div>
        <div aria-hidden="true" className="flex h-16 items-end pb-1">
          <Quote className="size-10 rotate-180 fill-current" strokeWidth={1.5} />
        </div>
        <blockquote className="mt-6 text-base/6">
          <p>{testimonial.quote}</p>
        </blockquote>
      </div>
      <figcaption className="flex items-center gap-4">
        {testimonial.portrait ? (
          <Image
            src={testimonial.portrait}
            alt=""
            width={44}
            height={44}
            unoptimized
            className="size-11 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-10 text-sm font-semibold text-primary">
            SL
          </span>
        )}
        <div>
          <p className="text-lg/6 font-medium">{testimonial.name}</p>
          <p className="mt-1 text-sm/5 text-muted-foreground">{testimonial.course}</p>
        </div>
      </figcaption>
    </figure>
  );
}

/** Homepage testimonials with responsive cards and leftward autoplay. */
export function TestimonialsSection() {
  const [showAll, setShowAll] = useState(false);

  return (
    <section id="testimonials" aria-labelledby="testimonials-heading" className="scroll-mt-16 bg-theme-muted">
      <Container className="grid grid-cols-1 gap-12 py-12 md:py-16 lg:gap-24 lg:py-24">
        <div className="grid max-w-[950px] justify-items-start gap-4">
          <p className="text-sm/4 font-medium text-primary">TESTIMONIAL</p>
          <h2 id="testimonials-heading" className="text-3xl font-semibold sm:text-4xl/10">
            What Our Learners Say About Their Experience
          </h2>
          <p className="text-lg/7 text-muted-foreground sm:text-xl/7">
            Hear from students who’ve learned new skills and grown with our courses. Their success stories inspire others to join and thrive.
          </p>
          <Button
            type="button"
            aria-controls="testimonial-cards"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Back to carousel" : "View all testimonials"}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>

        <Carousel
          id="testimonial-cards"
          label="Learner testimonials"
          itemLabel="testimonial"
          items={testimonials}
          getLabel={({ name }) => `${name}'s testimonial`}
          expanded={showAll}
        >
          {(testimonial) => <TestimonialCard testimonial={testimonial} />}
        </Carousel>
      </Container>
    </section>
  );
}
