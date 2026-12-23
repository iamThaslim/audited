import Image from "next/image";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { FOOTER_COURSES, FOOTER_GROUPS, FOOTER_LEGAL } from "@/data/footer";
import { SITE_BRAND } from "@/data/site";

const linkClass =
  "rounded-sm transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";

const socialIcons = [
  {
    label: "GitHub",
    color: "text-[#5189e8]",
    path: "M9 19c-4.3 1.4-4.3-2.4-6-3m12 6v-3.5a3 3 0 0 0-.8-2.3c2.7-.3 5.5-1.3 5.5-6a4.6 4.6 0 0 0-1.2-3.2 4.3 4.3 0 0 0-.1-3.2S17.4 3.5 15 5a12 12 0 0 0-6 0C6.6 3.5 5.6 3.8 5.6 3.8a4.3 4.3 0 0 0-.1 3.2 4.6 4.6 0 0 0-1.2 3.2c0 4.7 2.8 5.7 5.5 6a3 3 0 0 0-.8 2.3V22",
  },
  {
    label: "Instagram",
    color: "text-[#0086d3]",
    path: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm9 9a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm1.5-5.5h.01",
  },
  {
    label: "LinkedIn",
    color: "text-[#d47714]",
    path: "M3 9h4v12H3zM7 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm4 16v-7a5 5 0 0 1 10 0v7h-4v-7a1 1 0 0 0-2 0v7z",
  },
  {
    label: "YouTube",
    color: "text-[#ec515b]",
    path: "M21 8a2.5 2.5 0 0 0-1.8-1.8C17.6 6 14.4 6 12 6s-5.6 0-7.2.2A2.5 2.5 0 0 0 3 8a22 22 0 0 0 0 8 2.5 2.5 0 0 0 1.8 1.8c1.6.2 4.8.2 7.2.2s5.6 0 7.2-.2A2.5 2.5 0 0 0 21 16a22 22 0 0 0 0-8ZM10 9l5 3-5 3z",
  },
];

/** Homepage footer with course highlights and company information. */
export function Footer() {
  return (
    <footer className="bg-[linear-gradient(180deg,var(--theme-muted)_64.55%,#dcf2ff_100%)] text-muted-foreground">
      <div className="mx-auto w-full max-w-[1440px] px-4 md:px-8">
        <Container className="grid gap-10 px-0 py-12 md:px-8 md:py-16 lg:grid-cols-[minmax(0,273px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,273fr)_minmax(0,363fr)_minmax(0,500fr)] xl:py-24">
          <div className="flex max-w-[273px] flex-col items-start gap-4">
            <Link
              href="/"
              className={`flex items-center gap-3 text-xl/8 font-semibold text-foreground ${linkClass}`}
            >
              <span className="grid size-8 place-items-center rounded-full bg-primary text-white">
                <GraduationCap aria-hidden="true" className="size-5" />
              </span>
              {SITE_BRAND.name}
            </Link>
            <p className="text-base/6">
              Our platform helps learners build practical skills through structured
              courses, expert-led content, and flexible learning, designed for
              real-world growth.
            </p>
          </div>

          <section aria-labelledby="footer-courses" className="max-w-[500px]">
            <h2 id="footer-courses" className="text-lg/7 font-medium text-foreground">
              Courses
            </h2>
            <ul className="mt-5 grid gap-4">
              {FOOTER_COURSES.map((course) => (
                <li key={course.title} className="flex items-start gap-3">
                  <Image
                    src={course.image}
                    alt=""
                    width={112}
                    height={78}
                    unoptimized
                    className="h-[78px] w-[112px] shrink-0 rounded-lg object-cover"
                  />
                  <div className="flex min-w-0 flex-col gap-1.5 text-base/6">
                    <h3 className="font-medium text-foreground">{course.title}</h3>
                    <p>Connect with a network of driven professionals.</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid max-w-[600px] gap-x-6 gap-y-8 min-[360px]:grid-cols-2 lg:col-span-2 xl:col-span-1 xl:gap-x-0">
            {FOOTER_GROUPS.map((column) => (
              <div key={column[0].title} className="flex flex-col gap-6">
                {column.map((group) => (
                  <div key={group.title}>
                    <h2 className="text-lg/7 font-medium text-foreground">{group.title}</h2>
                    <ul className="mt-5 grid gap-3 text-base/6">
                      {group.items.map(({ label, href }) => (
                        <li key={label}>
                          {href ? <Link href={href} className={linkClass}>{label}</Link> : label}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </Container>

        <div className="border-t border-[#e4e8ef]">
          <Container className="flex min-h-[71px] flex-col items-start justify-between gap-5 px-0 py-6 sm:flex-row sm:flex-wrap sm:items-center sm:py-0 md:px-8">
            <p className="text-base/6 font-medium">
              © 2026 <span className="text-foreground">{SITE_BRAND.name}</span>
            </p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm/5">
              {FOOTER_LEGAL.map(({ label, href }) => (
                <li key={label}>
                  {href ? <Link href={href} className={linkClass}>{label}</Link> : label}
                </li>
              ))}
            </ul>
            <ul aria-label="Social platforms" className="flex items-center gap-4">
              {socialIcons.map(({ label, color, path }) => (
                <li key={label} className={color}>
                  <svg
                    role="img"
                    aria-label={label}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                  >
                    <path d={path} />
                  </svg>
                </li>
              ))}
            </ul>
          </Container>
        </div>
      </div>
    </footer>
  );
}
