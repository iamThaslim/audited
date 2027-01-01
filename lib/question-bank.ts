import { z } from "zod";
import type { SecACaseDoc, SecBQuestionDoc } from "@/types/lms";

const text = z.string().trim().min(1, "Enter the missing text.");
const labels = z.array(text).min(1);
const options = labels.min(2);
const index = z.number().int().nonnegative();
const indexes = z.array(index).min(1);
const question = { q: text, w: text };
const objective = z.discriminatedUnion("type", [
  z.object({ ...question, type: z.literal("mcq"), opts: options, ans: index }),
  z.object({ ...question, type: z.literal("multi"), opts: options, ans: indexes }),
  z.object({ ...question, type: z.literal("tbl"), rows: labels, cols: options, ans: indexes }),
  z.object({ ...question, type: z.literal("sel"), fields: z.array(z.tuple([text, options])).min(1), ans: indexes }),
]).refine(item => {
  switch (item.type) {
    case "mcq": return item.ans < item.opts.length;
    case "multi": return new Set(item.ans).size === item.ans.length && item.ans.every(i => i < item.opts.length);
    case "tbl": return item.ans.length === item.rows.length && item.ans.every(i => i < item.cols.length);
    case "sel": return item.ans.length === item.fields.length && item.ans.every((i, row) => i < item.fields[row][1].length);
  }
}, "Check the correct answers against the available options.");

const block = z.union([
  z.object({ h: text }), z.object({ p: text }), z.object({ ul: labels }),
  z.object({ ol: labels }), z.object({ table: z.array(labels).min(1) }),
]);
const identity = {
  id: text.regex(/^[a-zA-Z0-9_-]{1,100}$/, "Use letters, numbers, hyphens or underscores for the ID."),
  firm: z.string().optional(),
  topic: z.string().optional(),
};
const caseSchema = z.object({
  ...identity, name: text, session: z.string().optional(),
  sc: z.array(block).min(1),
  qs: z.array(objective).length(5, "Each Section A case needs exactly five questions."),
});
const writtenSchema = z.object({
  ...identity, title: text,
  scenario: text.refine(value => !value.replace(/<\/?(?:p|h4)>|<br\s*\/?>/gi, "").includes("<"),
    "Use plain text, paragraphs, headings (h4) or line breaks for the scenario."),
  parts: z.array(z.object({
    req: text, note: z.string().nullable().transform(value => value ?? undefined).optional(), marks: z.number().int().positive(),
    tpl: z.object({ cols: labels, rows: z.number().int().min(1).max(100) }).nullable(),
    model: z.array(z.object({ h: text, t: text, m: z.number().positive() })).min(1),
  })).min(1),
});

export const bankSchema = z.object({
  secA: z.array(caseSchema),
  B: z.array(writtenSchema),
}).refine(bank => [bank.secA, bank.B].every(list => new Set(list.map(item => item.id)).size === list.length),
  "Each item needs a unique ID within its section.");

export type ChapterBank = z.infer<typeof bankSchema>;

export function importBank(input: unknown, slug: string, current: ChapterBank): ChapterBank {
  const bank = z.object({
    secA: z.union([z.array(caseSchema), z.record(z.string(), z.unknown())]).optional(),
    B: z.union([z.array(writtenSchema), z.record(z.string(), z.unknown())]).optional(),
    meta: z.record(z.string(), z.object({ firm: z.string().optional(), topic: z.string().optional() })).optional(),
  }).parse(input);
  const secA = Array.isArray(bank.secA) ? bank.secA : bank.secA?.[slug];
  const written = Array.isArray(bank.B) ? bank.B : bank.B?.[slug];
  if (secA === undefined && written === undefined) {
    throw new Error("No questions found for " + slug + ". Check the chapter in the JSON file.");
  }
  const parsed = bankSchema.parse({ secA: secA ?? current.secA, B: written ?? current.B });
  if (written !== undefined) {
    parsed.B = parsed.B.map(item => ({ ...bank.meta?.[item.id], ...item }));
  }
  return parsed;
}

export function sectionACase(item: ChapterBank["secA"][number], chapterSlug: string, order: number): SecACaseDoc {
  return {
    paperCode: "AA-M27", chapterSlug, sectionType: "A", caseId: item.id, order,
    name: item.name, firm: item.firm || "", session: item.session || "ACCA Practice",
    topic: item.topic || "", durationSec: 600, sc: item.sc, qs: item.qs,
  };
}

export function sectionBQuestion(item: ChapterBank["B"][number], chapterSlug: string, order: number): SecBQuestionDoc {
  return {
    paperCode: "AA-M27", chapterSlug, sectionType: "B", caseId: item.id, order,
    title: item.title, firm: item.firm || "", topic: item.topic || "",
    totalMarks: item.parts.reduce((total, part) => total + part.marks, 0),
    scenario: item.scenario, parts: item.parts,
  };
}
