import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { getCurrentSessionUser, hashPassword } from "@/lib/auth";
import { getCollections } from "@/lib/db";

const loginRole = z.enum(["STUDENT", "MENTOR"]).default("STUDENT");
const createLoginSchema = z.object({
  role: loginRole,
  username: z.string().trim().min(2, "Username is required"),
  name: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email().optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters"),
  allowedPaperCodes: z.array(z.string()).default(["AA-M27"]),
});

const updateLoginSchema = z.object({
  role: loginRole,
  id: z.string().regex(/^[a-fA-F0-9]{24}$/),
  active: z.boolean().optional(),
  name: z.string().trim().min(2).optional(),
  password: z.string().min(6).optional(),
  allowedPaperCodes: z.array(z.string()).optional(),
});

export async function GET() {
  const session = await getCurrentSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { users, attempts } = await getCollections();
  const logins = await users
    .find({ role: { $in: ["STUDENT", "MENTOR"] } }, { projection: { passwordHash: 0 } })
    .sort({ createdAt: -1 })
    .toArray();

  const statsAgg = await attempts
    .aggregate<{
      _id: string;
      totalAttempts: number;
      secAAttempts: number;
      avgSecAPercent: number;
      lastActive: Date;
    }>([
      {
        $group: {
          _id: "$userId",
          totalAttempts: { $sum: 1 },
          secAAttempts: {
            $sum: { $cond: [{ $eq: ["$sectionType", "A"] }, 1, 0] },
          },
          avgSecAPercent: {
            $avg: {
              $cond: [
                {
                  $and: [
                    { $eq: ["$sectionType", "A"] },
                    { $gt: ["$maxScore", 0] },
                  ],
                },
                { $multiply: [{ $divide: ["$score", "$maxScore"] }, 100] },
                null,
              ],
            },
          },
          lastActive: { $max: "$submittedAt" },
        },
      },
    ])
    .toArray();

  const statsMap = new Map(statsAgg.map((s) => [s._id, s]));

  return NextResponse.json({
    mentors: logins.filter(u => u.role === "MENTOR").map(u => ({
      id: u._id.toString(), username: u.username, name: u.name, active: u.active,
    })),
    students: logins.filter(u => u.role === "STUDENT").map((u) => {
      const id = u._id!.toString();
      const st = statsMap.get(id);
      return {
        id,
        username: u.username,
        name: u.name,
        email: u.email || "",
        active: u.active,
        allowedPaperCodes: u.allowedPaperCodes,
        createdAt: u.createdAt,
        totalAttempts: st?.totalAttempts ?? 0,
        secAAttempts: st?.secAAttempts ?? 0,
        avgSecAPercent:
          st?.avgSecAPercent != null ? Math.round(st.avgSecAPercent) : null,
        lastActive: st?.lastActive ?? null,
      };
    }),
  });
}

export async function POST(request: Request) {
  const session = await getCurrentSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { users } = await getCollections();
    const existing = await users.findOne({
      username: {
        $regex: new RegExp(
          `^${parsed.data.username.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          "i"
        ),
      },
    });
    if (existing) {
      return NextResponse.json(
        { error: "A user with this username already exists" },
        { status: 409 }
      );
    }

    const now = new Date();
    const { role } = parsed.data;
    const allowedPaperCodes = role === "MENTOR" ? [] : parsed.data.allowedPaperCodes;
    const inserted = await users.insertOne({
      username: parsed.data.username,
      name: parsed.data.name,
      email: parsed.data.email || undefined,
      passwordHash: await hashPassword(parsed.data.password),
      role,
      active: true,
      allowedPaperCodes,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      {
        [role === "MENTOR" ? "mentor" : "student"]: {
          id: inserted.insertedId.toString(),
          username: parsed.data.username,
          name: parsed.data.name,
          email: parsed.data.email || "",
          active: true,
          allowedPaperCodes,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === 11000) {
      return NextResponse.json({ error: "A user with this username already exists" }, { status: 409 });
    }
    console.error("Create login error:", error);
    return NextResponse.json(
      { error: "Failed to create login" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const session = await getCurrentSessionUser();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = updateLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update" },
        { status: 400 }
      );
    }

    const { users } = await getCollections();
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof parsed.data.active === "boolean") updates.active = parsed.data.active;
    if (parsed.data.name) updates.name = parsed.data.name;
    if (parsed.data.role === "STUDENT" && parsed.data.allowedPaperCodes)
      updates.allowedPaperCodes = parsed.data.allowedPaperCodes;
    if (parsed.data.password)
      updates.passwordHash = await hashPassword(parsed.data.password);

    const result = await users.updateOne(
      { _id: new ObjectId(parsed.data.id), role: parsed.data.role },
      { $set: updates }
    );

    if (!result.matchedCount) return NextResponse.json({ error: "Login not found" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Update login error:", error);
    return NextResponse.json(
      { error: "Failed to update login" },
      { status: 500 }
    );
  }
}
