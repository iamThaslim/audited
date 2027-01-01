import { z } from "zod";

export const stepTypes = ["Learn", "Recall", "Section A", "Section B", "Close", "Break"] as const;
const title = z.string().trim().min(1).max(150);
const body = z.string().trim().max(10000);
const stepId = z.string().regex(/^[a-zA-Z0-9_-]{1,64}$/);
const step = z.object({
  id: stepId,
  kind: z.enum(stepTypes),
  title,
  time: z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/, "Use a 24-hour time such as 09:00."),
  minutes: z.number().int().min(1).max(1440),
  instructions: body.default(""),
  details: body.default(""),
  links: z.array(z.string().regex(/^\/portal\/tutor\/ch\d+\/(?:notes|section-[ab]\/[a-zA-Z0-9_-]+)$/)).max(10).default([]),
});
export const planSchema = z.object({
  title,
  description: body,
  guidance: body.default(""),
  days: z.array(z.object({
    title,
    description: body.default(""),
    goal: body.default(""),
    steps: z.array(step).min(1).max(40),
  })).min(1).max(31),
}).superRefine((plan, context) => {
  const ids = new Set<string>();
  plan.days.forEach((day, index) => {
    if (!day.steps.some(item => item.kind !== "Break")) {
      context.addIssue({ code: "custom", message: "Day " + (index + 1) + " needs at least one study step." });
    }
    for (const item of day.steps) {
      if (ids.has(item.id)) context.addIssue({ code: "custom", message: "Duplicate step ID " + item.id });
      ids.add(item.id);
    }
  });
});

export type Plan = z.infer<typeof planSchema>;
export type Day = Plan["days"][number];
export type Step = Day["steps"][number];
export type Resource = { path: string; label: string; kind: "Learn" | "Section A" | "Section B"; unlocked: boolean };
export type Progress = { done?: boolean; answer?: string };
export type Planner = { _id: string; draft: Plan; published?: Plan; revision: number; publishedRevision?: number };

export function dayDuration(day: Day) {
  const minutes = day.steps.reduce((total, item) => total + (item.kind === "Break" ? 0 : item.minutes), 0);
  const hours = Math.round(minutes / 60);
  return hours > 0 ? "about " + hours + (hours === 1 ? " hour" : " hours") : minutes + " min";
}

export function clock(time: string, offset = 0) {
  const [hours, minutes] = time.split(":").map(Number);
  const total = hours * 60 + minutes + offset;
  return (Math.floor(total / 60) % 12 || 12) + ":" + String(total % 60).padStart(2, "0");
}
