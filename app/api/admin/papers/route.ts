import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSessionUser } from "@/lib/auth";
import { getCollections } from "@/lib/db";

const createPaperSchema = z.object({
  code: z.string().trim().min(2).max(20),
  eyebrow: z.string().trim().min(2),
  title: z.string().trim().min(2),
  description: z.string().trim().min(2),
});

export async function GET() {
  const session = await getCurrentSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { papers } = await getCollections();
  const list = await papers.find({}).sort({ order: 1, createdAt: 1 }).toArray();
  return NextResponse.json({
    papers: list.map((p) => ({ ...p, _id: p._id?.toString() })),
  });
}

export async function POST(request: Request) {
  const session = await getCurrentSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createPaperSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid paper details" },
        { status: 400 }
      );
    }

    const { papers } = await getCollections();
    const code = parsed.data.code.toUpperCase();
    const exists = await papers.findOne({ code });
    if (exists) {
      return NextResponse.json(
        { error: "Paper code already exists" },
        { status: 409 }
      );
    }

    const count = await papers.countDocuments();
    const inserted = await papers.insertOne({
      code,
      eyebrow: parsed.data.eyebrow,
      title: parsed.data.title,
      description: parsed.data.description,
      active: true,
      order: count + 1,
      createdAt: new Date(),
    });

    return NextResponse.json(
      { paper: { _id: inserted.insertedId.toString(), ...parsed.data, code } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create paper error:", error);
    return NextResponse.json(
      { error: "Failed to create paper" },
      { status: 500 }
    );
  }
}
