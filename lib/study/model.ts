export type Role = "student" | "tutor";
export type Account = { _id: string; email: string; name: string; passwordHash: string; role: Role; enrolled: boolean; version: number };
export type Profile = { id: string; email: string; name: string; role: Role; enrolled: boolean };
export type Chapter = { _id: string; number: number; title: string; published: boolean };
export type Resource = { _id: string; chapterId: string; title: string; kind: "markdown" | "pdf" | "image" | "video"; content: string; mime?: string; published: boolean };
export type Progress = { _id: string; studentId: string; resourceId: string; openedAt: Date; reviewedAt?: Date };
export type ChoiceQuestion = { prompt: string; options: string[]; answer: number; explanation: string };
export type TheoryQuestion = { prompt: string; scenario: string; marks: number; modelAnswer: string; rubric: string };
export type Exercise = { _id: string; chapterId: string; title: string; published: boolean } & (
  { kind: "mcq"; questions: ChoiceQuestion[] } | { kind: "theory"; questions: TheoryQuestion[] }
);
export type AiState = { status: "unavailable" | "pending" | "ready"; lease?: string; startedAt?: Date; text?: string };
export type Attempt = {
  _id: string;
  studentId: string;
  exerciseId: string;
  activeKey?: string;
  exercise: Exercise;
  startedAt: Date;
  deadline?: Date;
  revision: number;
  answers: string[];
  choices?: number[];
  submittedAt?: Date;
  score?: number;
  feedback?: { marks: number; text: string; at: Date };
  ai?: AiState;
};

export function exerciseSummary(exercise: Exercise) {
  const marks = exercise.kind === "mcq" ? exercise.questions.length : exercise.questions.reduce((sum, question) => sum + question.marks, 0);
  return { id: exercise._id, title: exercise.title, kind: exercise.kind, count: exercise.questions.length, marks };
}

export function exerciseForStudent(exercise: Exercise, reveal: boolean) {
  return {
    ...exerciseSummary(exercise),
    questions: exercise.kind === "mcq"
      ? exercise.questions.map(({ prompt, options, answer, explanation }) => ({ prompt, options, ...(reveal ? { answer, explanation } : {}) }))
      : exercise.questions.map(({ prompt, scenario, marks, modelAnswer }) => ({ prompt, scenario, marks, ...(reveal ? { modelAnswer } : {}) })),
  };
}

export function attemptForStudent(attempt: Attempt) {
  return {
    id: attempt._id, exercise: exerciseForStudent(attempt.exercise, Boolean(attempt.submittedAt)),
    startedAt: attempt.startedAt, deadline: attempt.deadline, answers: attempt.answers, choices: attempt.choices,
    revision: attempt.revision, submittedAt: attempt.submittedAt, score: attempt.score,
    feedback: attempt.feedback, ai: attempt.ai && { status: attempt.ai.status, text: attempt.ai.text },
  };
}
