import { NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/auth";
import { seedDatabase } from "@/lib/seed";

export async function POST(request: Request) {
  const seedSecret = process.env.SEED_SECRET;
  const headerSecret = request.headers.get("x-seed-secret");
  const authorizedBySecret = Boolean(seedSecret && headerSecret === seedSecret);

  if (!authorizedBySecret) {
    const session = await getCurrentSessionUser();
    if (!session || session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  try {
    const result = await seedDatabase();
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    console.error("API seed failed:", error);
    return NextResponse.json(
      { error: "Seed failed. Check MongoDB connection." },
      { status: 500 }
    );
  }
}
