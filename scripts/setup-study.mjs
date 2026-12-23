import { existsSync } from "node:fs";
import { loadEnvFile } from "node:process";
import { randomUUID } from "node:crypto";
import { MongoClient } from "mongodb";
import { hashPassword } from "../lib/study/password.mjs";

for (const file of [".env.local", ".env"]) if (existsSync(file)) loadEnvFile(file);
const { MONGODB_URI, MONGODB_DB, AUDITED_TUTOR_NAME, AUDITED_TUTOR_EMAIL, AUDITED_TUTOR_PASSWORD } = process.env;
if (!MONGODB_URI || !MONGODB_DB) {
  console.error("Set MONGODB_URI and MONGODB_DB in .env or .env.local.");
  process.exit(1);
}
const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
try {
  const db = client.db(MONGODB_DB);
  await db.command({ ping: 1 });
  await Promise.all([
    db.collection("accounts").createIndex({ email: 1 }, { unique: true }),
    db.collection("sessions").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("loginLimits").createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection("aaChapters").createIndex({ number: 1 }, { unique: true }),
    db.collection("aaResources").createIndex({ chapterId: 1, published: 1 }),
    db.collection("aaExercises").createIndex({ chapterId: 1, published: 1 }),
    db.collection("aaProgress").createIndex({ studentId: 1 }),
    db.collection("aaAttempts").createIndex({ activeKey: 1 }, { unique: true, sparse: true }),
    db.collection("aaAttempts").createIndex({ studentId: 1, startedAt: -1 }),
    db.collection("aaAttempts").createIndex({ submittedAt: -1 }),
  ]);
  if (AUDITED_TUTOR_EMAIL || AUDITED_TUTOR_PASSWORD || AUDITED_TUTOR_NAME) {
    const email = AUDITED_TUTOR_EMAIL?.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !AUDITED_TUTOR_NAME?.trim() ||
      !AUDITED_TUTOR_PASSWORD || AUDITED_TUTOR_PASSWORD.length < 12 || AUDITED_TUTOR_PASSWORD.length > 128) {
      throw new Error("Bootstrap settings are incomplete.");
    }
    const existing = await db.collection("accounts").findOne({ email });
    if (existing && existing.role !== "tutor") throw new Error("Tutor email is already used.");
    if (!existing) await db.collection("accounts").insertOne({
      _id: randomUUID(), email, name: AUDITED_TUTOR_NAME.trim(), passwordHash: await hashPassword(AUDITED_TUTOR_PASSWORD),
      role: "tutor", enrolled: false, version: 0,
    });
    console.log(existing ? "Tutor account already exists." : "Tutor account created.");
  }
  console.log("Study database indexes are ready.");
} catch (error) {
  console.error("Database setup failed. Check the connection, database permissions and optional tutor settings.", error?.code ?? error?.name);
  process.exitCode = 1;
} finally {
  await client.close();
}
