import type { Binary, ObjectId } from "mongodb";
import type { ChapterBank } from "@/lib/question-bank";

export type UserRole = "ADMIN" | "STUDENT" | "MENTOR";

export interface UserDoc {
  _id?: ObjectId;
  username: string; // e.g. "AA2027-001" or "admin"
  name: string;
  email?: string;
  passwordHash: string;
  role: UserRole;
  active: boolean;
  allowedPaperCodes: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PaperDoc {
  _id?: ObjectId;
  code: string; // e.g. "AA-M27"
  eyebrow: string; // e.g. "ACCA AUDIT & ASSURANCE (AA)"
  title: string; // e.g. "AA March 2027 Exam session"
  description: string;
  active: boolean;
  order: number;
  createdAt: Date;
}

export interface ChapterDoc {
  _id?: ObjectId;
  paperCode: string;
  number: number;
  slug: string; // e.g. "ch1"
  partTitle: string; // e.g. "A. Audit framework & regulations"
  syllabusCode: string; // e.g. "Syllabus A1"
  title: string;
  description: string;
  isUnlocked: boolean;
  accentColor: "blue" | "teal" | "purple" | "amber";
  hasSectionA: boolean;
  hasSectionB: boolean;
  revision?: number;
  notesName?: string;
  notesPdf?: Binary;
  bank?: ChapterBank;
}

export type ScenarioBlock =
  | { h: string }
  | { p: string }
  | { ul: string[] }
  | { ol: string[] }
  | { table: string[][] };

export type SecAQuestion =
  | {
      type: "mcq";
      q: string;
      opts: string[];
      ans: number;
      w: string;
    }
  | {
      type: "multi";
      q: string;
      opts: string[];
      ans: number[];
      w: string;
    }
  | {
      type: "tbl";
      q: string;
      cols: string[];
      rows: string[];
      ans: number[];
      w: string;
    }
  | {
      type: "sel";
      q: string;
      fields: [string, string[]][];
      ans: number[];
      w: string;
    };

export interface SecACaseDoc {
  _id?: ObjectId;
  paperCode: string;
  chapterSlug: string; // "ch1" | "ch2" | ...
  sectionType: "A";
  caseId: string; // e.g. "kit-kamari"
  order: number;
  name: string;
  firm: string;
  session: string;
  topic: string;
  durationSec: number; // 600 (10 minutes)
  sc: ScenarioBlock[];
  qs: SecAQuestion[];
}

export interface SecBPartModelPoint {
  h: string;
  t: string;
  m: number;
}

export interface SecBPart {
  req: string;
  note?: string;
  marks: number;
  tpl: { cols: string[]; rows: number } | null;
  model: SecBPartModelPoint[];
}

export interface SecBQuestionDoc {
  _id?: ObjectId;
  paperCode: string;
  chapterSlug: string;
  sectionType: "B";
  caseId: string; // e.g. "ch1b1"
  order: number;
  title: string;
  firm?: string;
  topic?: string;
  totalMarks: number;
  scenario: string; // HTML string from question_bank.json
  parts: SecBPart[];
}

export interface WrittenReview {
  answers: { part: number; text?: string; rows?: string[][] }[];
  question?: Pick<SecBQuestionDoc, "scenario" | "parts">;
  source: "submitted" | "current" | "missing";
}

export interface AttemptDoc {
  _id?: ObjectId;
  userId: string;
  username: string;
  studentName: string;
  paperCode: string;
  chapterSlug: string;
  chapterNumber: number;
  sectionType: "A" | "B";
  caseId: string;
  caseTitle: string;
  attemptNumber: number;
  score: number;
  maxScore: number;
  timeUp: boolean;
  secondsTaken: number;
  // For Section A: user answers per question index
  secAAnswers?: unknown[];
  secAQuestions?: SecAQuestion[];
  secAResults?: { q: number; correct: boolean }[];
  // For Section B: user written answers per part index
  secBAnswers?: WrittenReview["answers"];
  secBQuestion?: WrittenReview["question"];
  submittedAt: Date;
}
