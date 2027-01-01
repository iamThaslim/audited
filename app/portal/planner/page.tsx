import { notFound } from "next/navigation";
import { getCurrentSessionUser } from "@/lib/auth";
import { paperCode } from "@/lib/portal-chapters";
import { plannerResources, plannerStore } from "@/lib/planner-store";
import { StudyPlanner } from "@/components/portal/StudyPlanner";

export default async function PlannerPage() {
  const user = await getCurrentSessionUser();
  if (!user || user.role === "MENTOR") notFound();
  const { plans, progress } = await plannerStore();
  const planner = await plans.findOne({ _id: paperCode }, { projection: { draft: 0 } });
  if (!planner?.published) notFound();

  const [resources, saved] = await Promise.all([
    plannerResources(),
    progress.find({ userId: user.id }, { projection: { _id: 0, userId: 0 } }).toArray(),
  ]);
  const initial = Object.fromEntries(saved.map(({ stepId, done, answer }) => [stepId, { done, answer }]));
  return (
    <StudyPlanner plan={planner.published} resources={resources} initial={initial}
      revision={user.role === "STUDENT" ? planner.publishedRevision : undefined} />
  );
}
