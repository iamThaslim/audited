import caseData from "./al-noor-case.json";
import { cellKey, type AuditSheet } from "@/lib/audit-calculations";

export const auditSheets = caseData as AuditSheet[];
export const auditInputs = auditSheets.flatMap(sheet => sheet.rows.flatMap(row => row.cells
  .filter(cell => cell.input)
  .map(cell => ({ sheet: sheet.name, key: cellKey(sheet.name, cell.ref), required: !cell.optional }))));

export const auditQuiz = [
  {
    question: "What is the reporting currency in the Al Noor case?",
    options: ["GBP", "AED", "USD"],
    answer: 1,
    explanation: "The case uses UAE dirhams (AED), as shown on the workbook’s Index and trial balance.",
  },
  {
    question: "What does a yellow cell indicate in the student workbook?",
    options: ["A linked source value", "An instructor review note", "A calculation or response for the student to work through"],
    answer: 2,
    explanation: "The Index identifies yellow cells as the student’s work. The guided lab calculates linked totals and lets you enter your own responses.",
  },
  {
    question: "Where do you bring together the misstatements identified in the working papers?",
    options: ["SUM — Summary of misstatements", "Index — Case guide", "TB — Trial balance"],
    answer: 0,
    explanation: "SUM combines the working papers’ findings for the overall evaluation.",
  },
];
