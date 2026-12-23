import type { Metadata } from "next";
import { StudentExam } from "./LiveStudy";

export const metadata: Metadata = { title: "My Papers | Audited" };
export default function Page() { return <StudentExam landing />; }
