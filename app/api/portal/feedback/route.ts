import { ObjectId } from "mongodb";
import { z } from "zod";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCollections } from "@/lib/db";
import { aiConfigured, requestFeedback } from "@/lib/study/ai";
import { json, failure } from "@/lib/study/http";

export async function POST(request: Request) {
  const user = await getCurrentSessionUser();
  if (user?.role !== "STUDENT") return json({ error: "Forbidden" }, 403);
  if (!aiConfigured()) return json({ error: "AI feedback is unavailable." }, 503);
  try {
    const { attemptId, part } = z.object({
      attemptId: z.string().regex(/^[a-fA-F0-9]{24}$/),
      part: z.number().int().nonnegative().optional(),
    }).parse(await request.json());
    const { attempts } = await getCollections();
    const attempt = await attempts.findOne({ _id: new ObjectId(attemptId), userId: user.id });
    if (!attempt) return json({ error: "Submission not found." }, 404);

    if (attempt.sectionType === "A") {
      const mistakes = attempt.secAResults?.filter(result => !result.correct).map(({ q }) => ({
        number: q, question: attempt.secAQuestions?.[q - 1], selected: attempt.secAAnswers?.[q - 1],
      }));
      if (!mistakes?.length || !attempt.secAQuestions) return json({ error: "No mistakes to explain." }, 400);
      const explanation = await requestFeedback(
        "Explain each missed ACCA audit question briefly using its explanation and zero-based answer indices. Use the option labels, not indices. Give one revision tip per mistake.",
        mistakes
      );
      return json({ explanation });
    }

    const requirement = part === undefined ? undefined : attempt.secBQuestion?.parts[part];
    const answer = attempt.secBAnswers?.find(item => item.part === part);
    const text = answer?.text ?? answer?.rows?.map(row => row.join(" | ")).join("\n") ?? "";
    if (!requirement || !text.replaceAll("|", "").trim()) return json({ error: "No written answer to review." }, 400);
    const output = await requestFeedback(
      "Compare the student's answer to each marking point. Return only a JSON object with a matched array of zero-based point indices supported by the answer and a short feedback string explaining omissions. Do not award official marks.",
      { requirement: requirement.req, scenario: attempt.secBQuestion?.scenario, points: requirement.model,
        headers: requirement.tpl?.cols, answer: text.slice(0, 8000) }
    );
    const feedback = z.object({
      matched: z.array(z.number().int().min(0).max(requirement.model.length - 1)),
      feedback: z.string().min(1),
    }).parse(JSON.parse(output.replace(/^```(?:json)?\s*|\s*```$/g, "")));
    return json(feedback);
  } catch (error) {
    return failure(error);
  }
}
