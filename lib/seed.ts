import { readFile } from "node:fs/promises";
import path from "node:path";
import { ensureIndexes, getCollections } from "@/lib/db";
import { hashPassword } from "@/lib/auth";
import type {
  ChapterDoc,
  SecACaseDoc,
  SecAQuestion,
  SecBPart,
  SecBQuestionDoc,
  ScenarioBlock,
} from "@/types/lms";

interface RawSecACase {
  id: string;
  name: string;
  firm?: string;
  session?: string;
  topic?: string;
  sc: ScenarioBlock[];
  qs: SecAQuestion[];
}

interface RawSecBItem {
  id: string;
  title: string;
  scenario: string;
  parts: SecBPart[];
}

interface RawQuestionBank {
  meta?: Record<string, { client?: string; firm?: string; topic?: string }>;
  secA: Record<string, RawSecACase[]>;
  B: Record<string, RawSecBItem[]>;
}

const DEFAULT_PAPER_CODE = "AA-M27";

const CHAPTER_DEFINITIONS: Omit<ChapterDoc, "_id" | "hasSectionA" | "hasSectionB">[] = [
  {
    paperCode: DEFAULT_PAPER_CODE,
    number: 1,
    slug: "ch1",
    partTitle: "A. Audit framework & regulations",
    syllabusCode: "Syllabus A1",
    title: "Introduction to assurance",
    description: "Why audits exist, assurance engagements, reasonable vs limited assurance.",
    isUnlocked: true,
    pdfUrl: "/materials/ch1-notes.pdf",
    accentColor: "blue",
  },
  {
    paperCode: DEFAULT_PAPER_CODE,
    number: 2,
    slug: "ch2",
    partTitle: "A. Audit framework & regulations",
    syllabusCode: "Syllabus A2",
    title: "External audit: rules & regulations",
    description: "Appointment, removal, rights and duties of external auditors, and ISAs.",
    isUnlocked: true,
    pdfUrl: "/materials/ch2-notes.pdf",
    accentColor: "teal",
  },
  {
    paperCode: DEFAULT_PAPER_CODE,
    number: 3,
    slug: "ch3",
    partTitle: "A. Audit framework & regulations",
    syllabusCode: "Syllabus A3",
    title: "Corporate governance",
    description: "Board composition, NEDs, audit committees, and internal audit reporting.",
    isUnlocked: true,
    pdfUrl: "/materials/ch3-notes.pdf",
    accentColor: "purple",
  },
  {
    paperCode: DEFAULT_PAPER_CODE,
    number: 4,
    slug: "ch4",
    partTitle: "A. Audit framework & regulations",
    syllabusCode: "Syllabus A4",
    title: "Professional ethics",
    description: "Fundamental principles, threats to independence, safeguards, and confidentiality.",
    isUnlocked: true,
    pdfUrl: "/materials/ch4-notes.pdf",
    accentColor: "amber",
  },
  {
    paperCode: DEFAULT_PAPER_CODE,
    number: 5,
    slug: "ch5",
    partTitle: "Chapters to follow",
    syllabusCode: "Syllabus B1",
    title: "Client acceptance & continuance",
    description: "Preconditions, engagement letters, and ethical screening.",
    isUnlocked: false,
    accentColor: "blue",
  },
  {
    paperCode: DEFAULT_PAPER_CODE,
    number: 6,
    slug: "ch6",
    partTitle: "Chapters to follow",
    syllabusCode: "Syllabus B2",
    title: "Audit planning",
    description: "Audit strategy, materiality, and understanding the entity.",
    isUnlocked: false,
    accentColor: "teal",
  },
  {
    paperCode: DEFAULT_PAPER_CODE,
    number: 7,
    slug: "ch7",
    partTitle: "Chapters to follow",
    syllabusCode: "Syllabus B3",
    title: "Audit risk: identifying & assessing risk",
    description: "Inherent, control, and detection risk in scenario questions.",
    isUnlocked: false,
    accentColor: "purple",
  },
  {
    paperCode: DEFAULT_PAPER_CODE,
    number: 8,
    slug: "ch8",
    partTitle: "Chapters to follow",
    syllabusCode: "Syllabus C1",
    title: "Internal control",
    description: "Control components, deficiencies, and recommendations.",
    isUnlocked: false,
    accentColor: "amber",
  },
  {
    paperCode: DEFAULT_PAPER_CODE,
    number: 9,
    slug: "ch9",
    partTitle: "Chapters to follow",
    syllabusCode: "Syllabus D1",
    title: "Assertions & audit evidence",
    description: "Financial statement assertions and audit procedures.",
    isUnlocked: false,
    accentColor: "blue",
  },
  {
    paperCode: DEFAULT_PAPER_CODE,
    number: 10,
    slug: "ch10",
    partTitle: "Chapters to follow",
    syllabusCode: "Syllabus D2",
    title: "Substantive procedures",
    description: "Testing receivables, inventory, payables, and cash.",
    isUnlocked: false,
    accentColor: "teal",
  },
];

export async function seedDatabase() {
  await ensureIndexes();
  const { users, papers, chapters, secACases, secBQuestions } =
    await getCollections();

  const jsonPath = path.join(process.cwd(), "AA march 2027", "question_bank.json");
  const rawContent = await readFile(jsonPath, "utf8");
  const bank = JSON.parse(rawContent) as RawQuestionBank;

  // 1. Upsert Paper
  await papers.updateOne(
    { code: DEFAULT_PAPER_CODE },
    {
      $set: {
        code: DEFAULT_PAPER_CODE,
        eyebrow: "ACCA AUDIT & ASSURANCE (AA)",
        title: "AA March 2027 Exam session",
        description:
          "Choose how you want to prepare. Everything is arranged chapter by chapter, with notes and exam-style practice.",
        active: true,
        order: 1,
      },
      $setOnInsert: { createdAt: new Date() },
    },
    { upsert: true }
  );

  // 2. Upsert Chapters
  for (const ch of CHAPTER_DEFINITIONS) {
    const hasSectionA = (bank.secA[ch.slug]?.length ?? 0) > 0;
    const hasSectionB = (bank.B[ch.slug]?.length ?? 0) > 0;

    await chapters.updateOne(
      { paperCode: ch.paperCode, number: ch.number },
      {
        $set: {
          ...ch,
          hasSectionA,
          hasSectionB,
        },
      },
      { upsert: true }
    );
  }

  // 3. Upsert Section A Cases
  let secACount = 0;
  for (const [chapterSlug, list] of Object.entries(bank.secA)) {
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const doc: Omit<SecACaseDoc, "_id"> = {
        paperCode: DEFAULT_PAPER_CODE,
        chapterSlug,
        sectionType: "A",
        caseId: item.id,
        order: i + 1,
        name: item.name,
        firm: item.firm || "",
        session: item.session || "ACCA Practice",
        topic: item.topic || "",
        durationSec: 600,
        sc: item.sc,
        qs: item.qs,
      };

      await secACases.updateOne(
        { paperCode: DEFAULT_PAPER_CODE, chapterSlug, caseId: item.id },
        { $set: doc },
        { upsert: true }
      );
      secACount++;
    }
  }

  // 4. Upsert Section B Questions
  let secBCount = 0;
  for (const [chapterSlug, list] of Object.entries(bank.B)) {
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      const meta = bank.meta?.[item.id];
      const totalMarks = item.parts.reduce((acc, part) => acc + part.marks, 0);

      const doc: Omit<SecBQuestionDoc, "_id"> = {
        paperCode: DEFAULT_PAPER_CODE,
        chapterSlug,
        sectionType: "B",
        caseId: item.id,
        order: i + 1,
        title: item.title,
        firm: meta?.firm || "",
        topic: meta?.topic || "",
        totalMarks,
        scenario: item.scenario,
        parts: item.parts,
      };

      await secBQuestions.updateOne(
        { paperCode: DEFAULT_PAPER_CODE, chapterSlug, caseId: item.id },
        { $set: doc },
        { upsert: true }
      );
      secBCount++;
    }
  }

  // 5. Ensure initial Admin and Demo Student exist
  const now = new Date();
  const adminUsername = process.env.ADMIN_USERNAME || "admin";
  const adminPassword = process.env.ADMIN_PASSWORD || "Safna@2027";
  const existingAdmin = await users.findOne({ username: adminUsername });

  if (!existingAdmin) {
    await users.insertOne({
      username: adminUsername,
      name: "Ms. Safna HB, ACCA",
      email: "admin@audited.in",
      passwordHash: await hashPassword(adminPassword),
      role: "ADMIN",
      active: true,
      allowedPaperCodes: [DEFAULT_PAPER_CODE],
      createdAt: now,
      updatedAt: now,
    });
  }

  const demoStudentUsername = "AA2027-001";
  const existingStudent = await users.findOne({ username: demoStudentUsername });
  if (!existingStudent) {
    await users.insertOne({
      username: demoStudentUsername,
      name: "Demo Student",
      passwordHash: await hashPassword("Student@2027"),
      role: "STUDENT",
      active: true,
      allowedPaperCodes: [DEFAULT_PAPER_CODE],
      createdAt: now,
      updatedAt: now,
    });
  }

  return {
    paperCode: DEFAULT_PAPER_CODE,
    chaptersCount: CHAPTER_DEFINITIONS.length,
    secACount,
    secBCount,
    adminUsername,
    demoStudentUsername,
  };
}
