import { cookies } from "next/headers";
import { io } from "next/cache";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { ObjectId } from "mongodb";
import { getCollections } from "@/lib/db";
import type { UserRole } from "@/types/lms";

export const SESSION_COOKIE_NAME = "audited_session";

export interface SessionPayload {
  sub: string;
  username: string;
  name: string;
  role: UserRole;
}

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "dev-only-audited-secret-change-in-production-env";
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    username: payload.username,
    name: payload.name,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.sub !== "string" ||
      typeof payload.username !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "ADMIN" && payload.role !== "STUDENT" && payload.role !== "MENTOR")
    ) {
      return null;
    }
    return {
      sub: payload.sub,
      username: payload.username,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function getCurrentSessionUser() {
  // Verify the live session only during a request, including JWT expiry checks.
  await io();
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const decoded = await verifySessionToken(token);
  if (!decoded) return null;

  try {
    const { users } = await getCollections();
    const user = await users.findOne(
      { _id: new ObjectId(decoded.sub), active: true },
      { projection: { passwordHash: 0 } }
    );
    if (!user) return null;
    return {
      id: user._id!.toString(),
      username: user.username,
      name: user.name,
      role: user.role,
      allowedPaperCodes: user.allowedPaperCodes,
    };
  } catch {
    return null;
  }
}
