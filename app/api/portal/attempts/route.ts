import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCollections } from "@/lib/db";
import { getPractice } from "@/lib/portal-chapters";
import { aiConfigured } from "@/lib/study/ai";
import type { SecAQuestion } from "@/types/lms";

const secASubmitSchema = z.object({
  sectionType: z.literal("A"),
  paperCode: z.string().min(1),
  chapterSlug: z.string().min(1),
  chapterNumber: z.number().int().positive(),
  caseId: z.string().min(1),
  answers: z.array(z.unknown()),
  secondsTaken: z.number().int().min(0),
  timeUp: z.boolean().default(false),
});

const secBSubmitSchema = z.object({
  sectionType: z.literal("B"),
  paperCode: z.string().min(1),
  chapterSlug: z.string().min(1),
  chapterNumber: z.number().int().positive(),
  caseId: z.string().min(1),
  secBAnswers: z.array(
    z.object({
      part: z.number().int().min(0),
      text: z.string().optional(),
      rows: z.array(z.array(z.string())).optional(),
    })
  ),
  secondsTaken: z.number().int().min(0),
});

const submitAttemptSchema = z.discriminatedUnion("sectionType", [
  secASubmitSchema,
  secBSubmitSchema,
]);

function gradeSecAQuestion(q: SecAQuestion, userAns: unknown): boolean {
  if (q.type === "mcq") {
    return typeof userAns === "number" && userAns === q.ans;
  }

  if (q.type === "multi") {
    if (!Array.isArray(userAns)) return false;
    const expected = [...q.ans].sort((a, b) => a - b);
    const actual = [...new Set(userAns.filter((x): x is number => typeof x === "number"))].sort(
      (a, b) => a - b
    );
    return (
      expected.length === actual.length &&
      expected.every((val, i) => val === actual[i])
    );
  }

  if (q.type === "tbl" || q.type === "sel") {
    if (!Array.isArray(userAns)) return false;
    return (
      q.ans.length === userAns.length &&
      q.ans.every((expectedVal, idx) => userAns[idx] === expectedVal)
    );
  }

  return false;
}

export async function GET(request: Request) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role === "MENTOR") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const caseId = searchParams.get("caseId");

  const { attempts } = await getCollections();
  const query: Record<string, unknown> = { userId: user.id };
  if (caseId) query.caseId = caseId;

  const list = await attempts
    .find(query, { projection: { secBQuestion: 0, secAQuestions: 0 } })
    .sort({ submittedAt: -1 })
    .limit(50)
    .toArray();

  return NextResponse.json({
    attempts: list.map((a) => ({
      ...a,
      _id: a._id?.toString(),
    })),
  });
}

export async function POST(request: Request) {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (user.role === "MENTOR") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  try {
    const body = await request.json();
    const parsed = submitAttemptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid submission" },
        { status: 400 }
      );
    }

    const { chapters, attempts } = await getCollections();
    const data = parsed.data;
    const chapter = await chapters.findOne({
      paperCode: data.paperCode, slug: data.chapterSlug, number: data.chapterNumber,
      ...(user.role === "ADMIN" ? {} : { isUnlocked: true }),
    }, { projection: { notesPdf: 0 } });
    if (!chapter) return NextResponse.json({ error: "Chapter not available" }, { status: 404 });
    const { cases, questions } = await getPractice(chapter);

    if (data.sectionType === "A") {
      const caseDoc = cases.find(item => item.caseId === data.caseId);

      if (!caseDoc) {
        return NextResponse.json({ error: "Case not found" }, { status: 404 });
      }

      const secAResults = caseDoc.qs.map((q, idx) => ({
        q: idx + 1,
        correct: gradeSecAQuestion(q, data.answers[idx]),
      }));

      const correctCount = secAResults.filter((r) => r.correct).length;
      const score = correctCount * 2;
      const maxScore = caseDoc.qs.length * 2;

      const prevCount = user.role === "ADMIN" ? 0 : await attempts.countDocuments({
        userId: user.id,
        chapterSlug: data.chapterSlug,
        caseId: data.caseId,
        sectionType: "A",
      });

      const doc = {
        userId: user.id,
        username: user.username,
        studentName: user.name,
        paperCode: data.paperCode,
        chapterSlug: data.chapterSlug,
        chapterNumber: data.chapterNumber,
        sectionType: "A" as const,
        caseId: data.caseId,
        caseTitle: caseDoc.name,
        attemptNumber: prevCount + 1,
        score,
        maxScore,
        timeUp: data.timeUp,
        secondsTaken: data.secondsTaken,
        secAAnswers: data.answers,
        secAQuestions: caseDoc.qs,
        secAResults,
        submittedAt: new Date(),
      };

      const inserted = user.role === "ADMIN" ? null : await attempts.insertOne(doc);

      return NextResponse.json({
        attemptId: inserted?.insertedId.toString(),
        aiAvailable: Boolean(inserted) && aiConfigured(),
        attemptNumber: doc.attemptNumber,
        score,
        maxScore,
        secAResults,
        solutions: caseDoc.qs.map((q) => ({
          ans: q.ans,
          explanation: q.w,
        })),
      });
    }

    // Section B
    const bDoc = questions.find(item => item.caseId === data.caseId);

    if (!bDoc) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const prevCount = user.role === "ADMIN" ? 0 : await attempts.countDocuments({
      userId: user.id,
      chapterSlug: data.chapterSlug,
      caseId: data.caseId,
      sectionType: "B",
    });

    const doc = {
      userId: user.id,
      username: user.username,
      studentName: user.name,
      paperCode: data.paperCode,
      chapterSlug: data.chapterSlug,
      chapterNumber: data.chapterNumber,
      sectionType: "B" as const,
      caseId: data.caseId,
      caseTitle: bDoc.title,
      attemptNumber: prevCount + 1,
      score: 0,
      maxScore: bDoc.totalMarks,
      timeUp: false,
      secondsTaken: data.secondsTaken,
      secBAnswers: data.secBAnswers,
      secBQuestion: { scenario: bDoc.scenario, parts: bDoc.parts },
      submittedAt: new Date(),
    };

    const inserted = user.role === "ADMIN" ? null : await attempts.insertOne(doc);

    return NextResponse.json({
      attemptId: inserted?.insertedId.toString(),
      aiAvailable: Boolean(inserted) && aiConfigured(),
      attemptNumber: doc.attemptNumber,
      maxScore: bDoc.totalMarks,
      parts: bDoc.parts.map((p) => ({
        req: p.req,
        marks: p.marks,
        model: p.model,
      })),
    });
  } catch (error) {
    console.error("Submit attempt error:", error);
    return NextResponse.json(
      { error: "Failed to save attempt" },
      { status: 500 }
    );
  }
}
