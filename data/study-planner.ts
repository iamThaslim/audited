import type { Plan, Step } from "@/lib/planner";

const components = [
  "**Control environment** — Governance, management attitudes and the tone set for internal control.",
  "**Risk assessment** — Identify risks, assess their likelihood and impact, and decide how to respond.",
  "**Information system & communication** — Record, process and report transactions and communicate responsibilities.",
  "**Control activities** — Authorisation, reconciliations, verification, access controls and segregation of duties.",
  "**Monitoring of controls** — Evaluate effectiveness over time and correct deficiencies promptly.",
].map((item, i) => (i + 1) + ". " + item).join("\n");

const sales = [
  "Customers are creditworthy.", "Credit limits are approved and observed.",
  "Orders are valid and authorised.", "Goods are despatched only against approved orders.",
  "Every despatch is invoiced.", "Invoices use authorised prices and discounts.",
  "Quantities and calculations are accurate.", "Sales are recorded promptly and completely.",
  "Sales are recorded in the correct period.", "Transactions go to the correct customer account.",
  "Cash received is recorded and banked promptly.", "Overdue balances are followed up.",
  "Bad debts are written off only with authority.",
].map((item, i) => (i + 1) + ". To ensure that " + item[0].toLowerCase() + item.slice(1)).join("\n");
const payroll = [
  "1. To ensure that only genuine employees are paid for work done.",
  "2. To ensure that employees are paid at the correct rates and on time.",
  "3. To ensure that pay and deductions are calculated accurately.",
  "4. To ensure that payroll is recorded in the correct ledger accounts.",
].join("\n");

function step(id: string, time: string, minutes: number, kind: Step["kind"], title: string,
  instructions: string, links: string[] = [], details = ""): Step {
  return { id, time, minutes, kind, title, instructions, links, details };
}

const notes = "/portal/tutor/ch8/notes";
const cases = "/portal/tutor/ch8/section-a/";
const written = "/portal/tutor/ch8/section-b/";

export const starterPlan: Plan = {
  title: "3 days, 3 chapters",
  description: "A day-by-day plan for Chapters 1, 2 and 8, with notes to read, recall exercises and Section A and Section B practice in the exam format.",
  guidance: [
    "Follow the steps in order. Adjust the times to suit your day.",
    "For Section A, allow 10 minutes for each five-question case. Read the explanations after locking your answers.",
    "For Section B, submit your response and compare it with the model answer and marking guide.",
    "Select Mark as done after each step to track your progress.",
  ].join("\n"),
  days: [
    {
      title: "Chapters 1 & 2",
      description: "Introduction to assurance · External audit: rules & regulations",
      goal: "Explain the five elements of an assurance engagement, compare an audit with a review, and state the duties, rights and removal process of the statutory auditor.",
      steps: [
        step("d1-notes", "09:00", 75, "Learn", "Chapter 1 notes",
          "Read the notes through once, then revisit **How it is examined**.\n\n- Why audits exist and the services auditors provide\n- The five elements of an assurance engagement\n- Reasonable and limited assurance\n- The audit opinion and audit process",
          ["/portal/tutor/ch1/notes"]),
        step("d1-recall", "10:30", 15, "Recall", "Say it without looking",
          "Close the notes. Write the **five elements** of an assurance engagement and three differences between an audit and a review. Then check.", [],
          "**The five elements of an assurance engagement**\n\n1. Three-party relationship — practitioner, responsible party and intended users.\n2. Subject matter — the data or assertions prepared by the responsible party.\n3. Criteria — the benchmark used to evaluate the subject matter.\n4. Evidence — sufficient appropriate evidence gathered with professional scepticism.\n5. Assurance report — a written report to the intended users.\n\n**Reasonable vs limited assurance**\n\n- Audit — risk reduced to an acceptably low level, tests of controls and substantive procedures, positive opinion.\n- Review — enquiry and analytical procedures, negative conclusion, lower assurance."),
        step("d1-cases", "10:50", 35, "Section A", "Chapter 1: two timed cases",
          "Allow 10 minutes for each case. After locking your answers, read every explanation.",
          ["/portal/tutor/ch1/section-a/kit-kamari", "/portal/tutor/ch1/section-a/mj22-doge"]),
        step("d1-written", "11:30", 35, "Section B", "Chapter 1: Fennel Co (10 marks)",
          "Allow about 18 minutes to write. Submit, then compare your answer with the marking guide.", ["/portal/tutor/ch1/section-b/ch1b1"]),
        step("d1-lunch", "12:15", 60, "Break", "Lunch break", ""),
        step("d1-notes2", "13:15", 90, "Learn", "Chapter 2 notes",
          "Take the chapter in three parts, with a two-minute pause between them.\n\n- Regulation, IFAC and the authority of ISAs\n- Statutory audit, exemptions and eligibility\n- Duties, rights, appointment, removal, resignation and limitations",
          ["/portal/tutor/ch2/notes"]),
        step("d1-rights", "14:50", 15, "Recall", "Duties & rights",
          "Without looking, list the duties and rights of the statutory auditor. Then check.", [],
          "**Duties**\n\nReport to shareholders on the financial statements, accounting records, information received and consistency of the directors’ report.\n\n**Rights**\n\nAccess books, accounts and vouchers, require explanations from officers, receive notice of general meetings, attend and speak on audit matters."),
        step("d1-colour", "15:10", 25, "Section A", "Chapter 2: Colour Co",
          "Practise removal of the auditor, assurance engagements and a profit forecast review. Allow 10 minutes for the case and review the explanations.",
          ["/portal/tutor/ch2/section-a/sd25-colour"]),
        step("d1-close", "15:40", 10, "Close", "Close Day 1", "Write down the two topics you found hardest today and bring them to class. Tomorrow is Chapter 8."),
      ],
    },
    {
      title: "Chapter 8: learn & Section A",
      description: "Internal control systems · components, sales & payroll objectives",
      goal: "Name and describe the five components of internal control and write the control objectives of the sales and payroll systems from memory.",
      steps: [
        step("d2-components", "09:00", 45, "Learn", "The five components of internal control",
          "Learn the five names in order and one line on each. This is a 5-mark requirement.", [notes], components),
        step("d2-recall", "09:50", 10, "Recall", "Cover and write",
          "Cover the panel above. Write the five components with one line on each. Then check.", [], components),
        step("d2-sales", "10:05", 55, "Learn", "Sales system: control objectives",
          "Learn the 13 objectives in the order of the sales cycle. Then read the Sales and receivables table in the notes, pairing each control with its test.", [notes], sales),
        step("d2-payroll", "11:00", 40, "Learn", "Payroll system: control objectives",
          "Learn the four objectives. Review segregation of duties, joiner forms, clock cards, gross-to-net checks and restricted access to the master file.", [notes], payroll),
        step("d2-objectives", "11:45", 15, "Recall", "Objectives from memory",
          "Write six sales objectives and all four payroll objectives, each starting “To ensure that…”", [], "**Sales**\n\n" + sales + "\n\n**Payroll**\n\n" + payroll),
        step("d2-lunch", "12:00", 60, "Break", "Lunch break", ""),
        step("d2-cases", "13:00", 60, "Section A", "Two timed cases",
          "Halestorm Co covers sales and despatch. Coastal Co covers documentation methods, purchases and payroll. Allow ten minutes each, then review every explanation.",
          [cases + "kit-halestorm", cases + "kit-coastal"]),
        step("d2-written", "14:05", 50, "Section B", "Whittaker Co (20 marks)",
          "Review sales controls, payroll and bank deficiencies and recommendations. Allow 36 minutes to write, then check the marking guide.", [written + "ch8b2"]),
        step("d2-close", "15:05", 15, "Close", "Close Day 2", "Write one line on each point you missed. Retest these tomorrow."),
      ],
    },
    {
      title: "Chapter 8: exam practice",
      description: "Section A & Section B practice",
      goal: "Apply control objectives to exam scenarios and write specific recommendations for each deficiency.",
      steps: [
        step("d3-review", "09:00", 20, "Recall", "Review yesterday’s gaps", "Write the objectives you missed yesterday. Check your answers against the notes.", [notes]),
        step("d3-cases", "09:25", 55, "Section A", "Three timed cases", "Spend ten minutes on each case and review your mistakes.", [cases + "kit-swandive", cases + "kit-primrose", cases + "kit-shroom"]),
        step("d3-castle", "10:25", 70, "Section B", "Castle Courier Co (30 marks)", "Allow 54 minutes to write and use the remaining time to review your answer.", [written + "ch8b1"]),
        step("d3-lunch", "11:45", 60, "Break", "Lunch break", ""),
        step("d3-amberjack", "12:45", 50, "Section B", "Amberjack Co (20 marks)", "Allow 36 minutes to write. Check the report to management against the model answer.", [written + "ch8b3"]),
        step("d3-caterpillar", "13:40", 50, "Section B", "Caterpillar Co (20 marks)", "Allow 36 minutes to write. Review the cash receipts objectives and tests of control.", [written + "ch8b4"]),
        step("d3-retake", "14:35", 35, "Learn", "Revisit missed points", "Review the relevant controls in the notes and rewrite your weakest answer.", [notes]),
        step("d3-close", "15:15", 20, "Close", "Close Day 3", "List the topics to revisit before your next class."),
      ],
    },
  ],
};
