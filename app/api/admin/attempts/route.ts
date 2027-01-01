import { ObjectId } from "mongodb";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCollections } from "@/lib/db";
import { getPractice } from "@/lib/portal-chapters";
import { failure, json } from "@/lib/study/http";
import type { WrittenReview } from "@/types/lms";

export async function GET(request: Request) {
  const session = await getCurrentSessionUser();
  if (session?.role !== "ADMIN" && session?.role !== "MENTOR") {
    return json({ error: "Forbidden" }, 403);
  }

  try {
    const { attempts, chapters } = await getCollections();
    const id = new URL(request.url).searchParams.get("id");
    if (id === null) {
      const list = await attempts
        .find({}, { projection: { secAAnswers: 0, secAQuestions: 0, secAResults: 0, secBAnswers: 0, secBQuestion: 0 } })
        .sort({ submittedAt: -1 })
        .limit(100)
        .toArray();
      return json({ attempts: list });
    }

    if (!ObjectId.isValid(id)) return json({ error: "Invalid attempt ID." }, 400);
    const attempt = await attempts.findOne({ _id: new ObjectId(id), sectionType: "B" });
    if (!attempt) return json({ error: "Written submission not found." }, 404);

    const review: WrittenReview = {
      answers: attempt.secBAnswers ?? [],
      question: attempt.secBQuestion,
      source: attempt.secBQuestion ? "submitted" : "missing",
    };
    if (!review.question) {
      // Older attempts only stored answers. The current question may have been edited.
      const chapter = await chapters.findOne(
        { paperCode: attempt.paperCode, slug: attempt.chapterSlug },
        { projection: { notesPdf: 0 } }
      );
      if (chapter) {
        const { questions } = await getPractice(chapter);
        const item = questions.find(q => q.caseId === attempt.caseId);
        if (item) {
          review.question = { scenario: item.scenario, parts: item.parts };
          review.source = "current";
        }
      }
    }
    return json(review);
  } catch (error) {
    return failure(error);
  }
}
