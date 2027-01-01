import { z } from "zod";
import { getCurrentSessionUser } from "@/lib/auth";
import { paperCode } from "@/lib/portal-chapters";
import { plannerStore } from "@/lib/planner-store";
import { failure, json } from "@/lib/study/http";

export async function PATCH(request: Request) {
  const user = await getCurrentSessionUser();
  if (user?.role !== "STUDENT") return json({ error: "Forbidden" }, 403);
  try {
    const { revision, stepId, ...change } = z.object({
      revision: z.number().int().positive(),
      stepId: z.string().max(64),
      done: z.boolean().optional(),
      answer: z.string().max(10000).optional(),
    }).parse(await request.json());
    const { plans, progress } = await plannerStore();
    const planner = await plans.findOne({ _id: paperCode, publishedRevision: revision }, { projection: { published: 1 } });
    const step = planner?.published?.days.flatMap(day => day.steps).find(item => item.id === stepId);
    if (!step) return json({ error: "The plan changed. Reload it before saving." }, 409);
    if (step.kind === "Break" || (change.answer !== undefined && step.kind !== "Recall")) {
      return json({ error: "This step does not accept that update." }, 400);
    }
    await progress.updateOne({ _id: user.id + ":" + stepId }, {
      $set: { userId: user.id, stepId, ...change },
    }, { upsert: true });
    return json({ ok: true });
  } catch (error) {
    return failure(error);
  }
}
