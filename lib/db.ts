import { MongoClient, type Db } from "mongodb";
import { io } from "next/cache";
import type {
  AttemptDoc,
  ChapterDoc,
  PaperDoc,
  SecACaseDoc,
  SecBQuestionDoc,
  UserDoc,
} from "@/types/lms";

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

function getMongoUri(): string {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI environment variable is not configured.");
  }
  return uri;
}

function getClientPromise(): Promise<MongoClient> {
  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(getMongoUri(), {
      maxPoolSize: 10,
    });
    globalThis._mongoClientPromise = client.connect();
  }
  return globalThis._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  // MongoDB reads the clock internally, even when reusing a connection.
  await io();
  const client = await getClientPromise();
  const dbName = process.env.MONGODB_DB || "audited";
  return client.db(dbName);
}

export async function getCollections() {
  const db = await getDb();
  return {
    db,
    users: db.collection<UserDoc>("users"),
    papers: db.collection<PaperDoc>("papers"),
    chapters: db.collection<ChapterDoc>("chapters"),
    secACases: db.collection<SecACaseDoc>("sec_a_cases"),
    secBQuestions: db.collection<SecBQuestionDoc>("sec_b_questions"),
    attempts: db.collection<AttemptDoc>("attempts"),
  };
}

let indexesEnsured = false;

export async function ensureIndexes() {
  if (indexesEnsured) return;
  const { users, papers, chapters, secACases, secBQuestions, attempts } =
    await getCollections();

  await Promise.all([
    users.createIndex({ username: 1 }, { unique: true }),
    papers.createIndex({ code: 1 }, { unique: true }),
    chapters.createIndex({ paperCode: 1, number: 1 }, { unique: true }),
    secACases.createIndex({ paperCode: 1, chapterSlug: 1, caseId: 1 }, { unique: true }),
    secBQuestions.createIndex({ paperCode: 1, chapterSlug: 1, caseId: 1 }, { unique: true }),
    attempts.createIndex({ userId: 1, caseId: 1, submittedAt: -1 }),
    attempts.createIndex({ paperCode: 1, submittedAt: -1 }),
  ]);

  indexesEnsured = true;
}
