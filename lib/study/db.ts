import { MongoClient } from "mongodb";
import type { Account, Attempt, Chapter, Exercise, Progress, Resource } from "./model";

type Session = { _id: string; accountId: string; version: number; expiresAt: Date };
type LoginLimit = { _id: string; count: number; expiresAt: Date };

const globalMongo = globalThis as typeof globalThis & { auditedMongo?: MongoClient };

export function studyDb() {
  const uri = process.env.MONGODB_URI;
  const database = process.env.MONGODB_DB;
  if (!uri || !database) throw new Error("Study database is not configured.");
  const client = globalMongo.auditedMongo ??= new MongoClient(uri, {
    maxPoolSize: 10, serverSelectionTimeoutMS: 6000, connectTimeoutMS: 6000,
  });
  const db = client.db(database);
  return {
    db,
    accounts: db.collection<Account>("accounts"),
    sessions: db.collection<Session>("sessions"),
    limits: db.collection<LoginLimit>("loginLimits"),
    chapters: db.collection<Chapter>("aaChapters"),
    resources: db.collection<Resource>("aaResources"),
    progress: db.collection<Progress>("aaProgress"),
    exercises: db.collection<Exercise>("aaExercises"),
    attempts: db.collection<Attempt>("aaAttempts"),
  };
}

export type StudyDb = ReturnType<typeof studyDb>;
