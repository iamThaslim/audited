import { z } from "zod";

export const id = z.string().uuid();
export const email = z.string().trim().toLowerCase().email().max(254);
export const password = z.string().min(12).max(128);
const title = z.string().trim().min(1).max(160);
const question = z.string().trim().min(1).max(12000);
const optionalText = z.string().trim().max(12000);
export const chapterInput = z.object({ id: id.optional(), title, number: z.number().int().min(1).max(999), published: z.boolean() });
export const studentInput = z.object({ name: title, email, password, enrolled: z.boolean() });
const exerciseBase = { id: id.optional(), chapterId: id, title, published: z.boolean() };
export const exerciseInput = z.discriminatedUnion("kind", [
  z.object({ ...exerciseBase, kind: z.literal("mcq"), questions: z.array(z.object({
    prompt: question, options: z.array(question).min(2).max(8), answer: z.number().int().min(0), explanation: question,
  }).refine(value => value.answer < value.options.length, "Choose a valid correct answer.")).min(1).max(40) }),
  z.object({ ...exerciseBase, kind: z.literal("theory"), questions: z.array(z.object({
    prompt: question, scenario: optionalText, marks: z.number().int().min(1).max(100), modelAnswer: question, rubric: question,
  })).min(1).max(20) }),
]);
export const resourceInput = z.object({
  id: id.optional(), chapterId: id, title, kind: z.enum(["markdown", "video"]), content: z.string().trim().min(1).max(250000), published: z.boolean(),
});
export const draftInput = z.object({ revision: z.number().int().nonnegative(), answers: z.array(z.string().max(60000)).max(20) });

export function youtubeUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password &&
      ["www.youtube.com", "youtube.com", "youtu.be"].includes(url.hostname);
  } catch { return false; }
}
