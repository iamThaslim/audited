import { z } from "zod";
import { getCurrentSessionUser } from "@/lib/auth";
import { paperCode } from "@/lib/portal-chapters";
import { plannerResources, plannerStore } from "@/lib/planner-store";
import { planSchema } from "@/lib/planner";
import { failure, json } from "@/lib/study/http";

export async function GET() {
  if ((await getCurrentSessionUser())?.role !== "ADMIN") return json({ error: "Forbidden" }, 403);
  try {
    const { plans } = await plannerStore();
    const [planner, resources] = await Promise.all([
      plans.findOne({ _id: paperCode }, { projection: { published: 0 } }),
      plannerResources(),
    ]);
    return json({ planner, resources });
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: Request) {
  if ((await getCurrentSessionUser())?.role !== "ADMIN") return json({ error: "Forbidden" }, 403);
  try {
    const { draft, revision, publish } = z.object({
      revision: z.number().int().nonnegative(), draft: planSchema, publish: z.boolean(),
    }).parse(await request.json());
    if (publish) {
      const available = new Set((await plannerResources()).filter(item => item.unlocked).map(item => item.path));
      for (const day of draft.days) {
        for (const step of day.steps) {
          if (step.links.some(path => !available.has(path))) {
            return json({ error: step.title + " links to a locked or missing resource. Check its links before publishing." }, 400);
          }
        }
      }
    }
    const { plans } = await plannerStore();
    const next = revision + 1;
    const update = { draft, revision: next, ...(publish ? { published: draft, publishedRevision: next } : {}) };
    const result = await plans.updateOne({ _id: paperCode, revision }, { $set: update }, { upsert: revision === 0 });
    if (!result.matchedCount && !result.upsertedCount) {
      return json({ error: "Another admin updated the plan. Reload the planner before saving." }, 409);
    }
    return json({ revision: next });
  } catch (error) {
    return failure(error);
  }
}
