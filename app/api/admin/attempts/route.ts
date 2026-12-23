import { NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCollections } from "@/lib/db";

export async function GET() {
  const session = await getCurrentSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { attempts } = await getCollections();
  const list = await attempts
    .find({})
    .sort({ submittedAt: -1 })
    .limit(100)
    .toArray();

  return NextResponse.json({
    attempts: list.map((a) => ({ ...a, _id: a._id?.toString() })),
  });
}
