import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCollections } from "@/lib/db";

const patchChapterSchema = z.object({
  id: z.string().min(1),
  isUnlocked: z.boolean(),
});

export async function GET() {
  const session = await getCurrentSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { chapters } = await getCollections();
  const list = await chapters.find({}).sort({ paperCode: 1, number: 1 }).toArray();
  return NextResponse.json({
    chapters: list.map((c) => ({ ...c, _id: c._id?.toString() })),
  });
}

export async function PATCH(request: Request) {
  const session = await getCurrentSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = patchChapterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    const { chapters } = await getCollections();
    await chapters.updateOne(
      { _id: new ObjectId(parsed.data.id) },
      { $set: { isUnlocked: parsed.data.isUnlocked } }
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Update chapter error:", error);
    return NextResponse.json(
      { error: "Failed to update chapter" },
      { status: 500 }
    );
  }
}
