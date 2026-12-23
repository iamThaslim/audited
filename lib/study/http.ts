import { NextResponse } from "next/server";
import { ZodError } from "zod";

export class StudyError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

export function json(value: unknown, status = 200) {
  return NextResponse.json(value, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function failure(error: unknown) {
  if (error instanceof StudyError) return json({ error: error.message }, error.status);
  if (error instanceof ZodError) return json({ error: error.issues[0]?.message ?? "Check the information you entered." }, 400);
  if (error instanceof Error && "code" in error && error.code === 11000) {
    return json({ error: "A record with these details already exists." }, 409);
  }
  return json({ error: "The study service is unavailable. Try again shortly." }, 503);
}
