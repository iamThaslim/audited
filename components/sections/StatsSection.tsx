import { CountUp, FadeUp } from "@/components/motion/MotionPrimitives";
import { STATS_ITEMS } from "@/data/site";

export function StatsSection() {
  return (
    <section
      aria-label="Platform statistics"
      className="w-full border-y border-border/60 bg-theme-muted"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="mx-auto flex min-h-[242px] w-full max-w-[1280px] items-center px-6 py-14 sm:px-10 lg:py-20">
          <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
            {STATS_ITEMS.map((item, idx) => (
              <FadeUp
                key={item.id}
                delay={idx * 0.06}
                className="mx-auto flex min-h-[82px] w-full min-w-[190px] max-w-[270px] flex-col items-center justify-start gap-[14px] text-center"
              >
                <p className="text-3xl font-bold leading-none tracking-tight text-foreground sm:text-4xl lg:text-[40px]">
                  <CountUp value={item.value} suffix={item.suffix} />
                </p>
                <p className="text-sm font-medium leading-5 text-muted-foreground">
                  {item.label}
                </p>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
