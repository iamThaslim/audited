import { Pause, Play } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { STUDENT_EMPLOYERS } from "@/data/site";
import { cn } from "@/lib/utils";
import styles from "./EmployersSection.module.css";

/** Employers named in the student placement reference. */
export function EmployersSection() {
  return (
    <section aria-labelledby="employers-heading" className="bg-theme-muted">
      <Container className="py-12 sm:px-10 lg:px-10 lg:py-20">
        <div className="relative grid gap-6 lg:gap-8">
          <h2 id="employers-heading" className="px-9 text-center text-lg/6 font-medium">
            Where our students work
          </h2>
          <input
            id="pause-employer-scroll"
            type="checkbox"
            className={cn(styles.pauseInput, "peer sr-only motion-reduce:hidden")}
          />
          <label
            htmlFor="pause-employer-scroll"
            className={cn(
              styles.pauseControl,
              "absolute right-0 top-0 grid size-6 cursor-pointer place-items-center rounded-full text-muted-foreground hover:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-primary motion-reduce:hidden",
            )}
          >
            <span className="sr-only">Pause scrolling employer names</span>
            <Pause aria-hidden="true" className={cn(styles.pauseIcon, "size-3.5")} />
            <Play aria-hidden="true" className={cn(styles.playIcon, "size-3.5")} />
          </label>

          <div className={styles.viewport}>
            <div className={styles.track}>
              {[false, true].map((duplicate) => (
                <ul
                  key={String(duplicate)}
                  role="list"
                  aria-hidden={duplicate || undefined}
                  className={styles.names}
                >
                  {STUDENT_EMPLOYERS.map((employer) => (
                    <li
                      key={employer}
                      className={cn(
                        styles.name,
                        "flex h-10 min-w-24 items-center justify-center rounded-full border border-border bg-surface px-5 text-base font-semibold text-muted-foreground sm:text-lg",
                      )}
                    >
                      {employer}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
