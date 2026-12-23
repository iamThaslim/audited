import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { z } from "zod";
import { aiConfigured, processFeedback } from "./ai";
import { answerText, readAnswer } from "./answer";
import type { StudyDb } from "./db";
import { json, StudyError } from "./http";
import { attemptForStudent, exerciseForStudent, exerciseSummary, type Account, type Attempt } from "./model";
import { draftInput, id } from "./validation";

async function findExercise(store: StudyDb, exerciseId: string) {
  const exercise = await store.exercises.findOne({ _id: exerciseId, published: true });
  if (!exercise || !(await store.chapters.findOne({ _id: exercise.chapterId, published: true }))) {
    throw new StudyError("Exercise not found.", 404);
  }
  return exercise;
}

export async function studentRead(store: StudyDb, user: Account, query: URLSearchParams) {
  const attemptId = query.get("attempt");
  const exerciseId = query.get("exercise");
  const resourceId = query.get("resource");
  if (attemptId) {
    const attempt = await store.attempts.findOne({ _id: id.parse(attemptId), studentId: user._id });
    if (!attempt) throw new StudyError("Attempt not found.", 404);
    if (attempt.ai?.status === "pending" && (!attempt.ai.startedAt || +attempt.ai.startedAt < Date.now() - 120000)) {
      after(() => processFeedback(store, attempt._id));
    }
    return json({ attempt: attemptForStudent(attempt), serverNow: Date.now() });
  }
  if (exerciseId) {
    const exercise = await findExercise(store, id.parse(exerciseId));
    const active = exercise.kind === "theory" && await store.attempts.findOne({ activeKey: user._id + ":" + exercise._id });
    return json({ exercise: exerciseForStudent(exercise, exercise.kind === "theory" && !active), activeId: active ? active._id : undefined });
  }
  if (resourceId) {
    const resource = await store.resources.findOne({ _id: id.parse(resourceId), published: true, kind: { $in: ["markdown", "video"] } });
    if (!resource || !(await store.chapters.findOne({ _id: resource.chapterId, published: true }))) {
      throw new StudyError("Resource not found.", 404);
    }
    return json({ resource });
  }

  const chapters = await store.chapters.find({ published: true }).sort({ number: 1 }).toArray();
  const chapterIds = chapters.map(chapter => chapter._id);
  const [resources, progress, exercises, attempts] = await Promise.all([
    store.resources.find({ chapterId: { $in: chapterIds }, published: true, kind: { $ne: "image" } }, { projection: { content: 0 } }).toArray(),
    store.progress.find({ studentId: user._id }).toArray(),
    store.exercises.find({ chapterId: { $in: chapterIds }, published: true }).toArray(),
    store.attempts.find({ studentId: user._id }).sort({ startedAt: -1 }).limit(100).toArray(),
  ]);
  return json({
    chapters, resources, progress, exercises: exercises.map(exercise => ({ ...exerciseSummary(exercise), chapterId: exercise.chapterId })),
    attempts: attempts.map(attempt => ({
      id: attempt._id, exercise: exerciseSummary(attempt.exercise), score: attempt.score,
      submittedAt: attempt.submittedAt, reviewed: Boolean(attempt.feedback),
    })),
  });
}

export async function studentWrite(store: StudyDb, user: Account, input: Record<string, unknown>) {
  switch (input.action) {
    case "progress": {
      const resourceId = id.parse(input.id);
      const reviewed = z.boolean().optional().parse(input.reviewed);
      const resource = await store.resources.findOne({ _id: resourceId, published: true, kind: { $ne: "image" } });
      if (!resource || !(await store.chapters.findOne({ _id: resource.chapterId, published: true }))) throw new StudyError("Resource not found.", 404);
      await store.progress.updateOne({ _id: user._id + ":" + resourceId }, {
        $setOnInsert: { studentId: user._id, resourceId, openedAt: new Date() },
        ...(reviewed === true && { $set: { reviewedAt: new Date() } }),
        ...(reviewed === false && { $unset: { reviewedAt: "" } }),
      }, { upsert: true });
      return json({ ok: true });
    }
    case "startTheory": {
      const exerciseId = id.parse(input.id);
      const activeKey = user._id + ":" + exerciseId;
      const existing = await store.attempts.findOne({ activeKey });
      if (existing) return json({ id: existing._id });
      const exercise = await findExercise(store, exerciseId);
      if (exercise.kind !== "theory") throw new StudyError("Select a written exercise.");
      const startedAt = new Date();
      const initial = {
        _id: randomUUID(), studentId: user._id, exerciseId, exercise, activeKey, startedAt, revision: 0,
        deadline: new Date(+startedAt + exerciseSummary(exercise).marks * 120000),
        answers: exercise.questions.map(() => ""),
      };
      const attempt = await store.attempts.findOneAndUpdate({ activeKey }, { $setOnInsert: initial }, { upsert: true, returnDocument: "after" })
        .catch(async error => {
          if (error?.code === 11000) return store.attempts.findOne({ activeKey });
          throw error;
        });
      if (!attempt) throw new StudyError("Could not start the attempt. Try again.", 409);
      return json({ id: attempt._id });
    }
    case "submitMcq": {
      const exercise = await findExercise(store, id.parse(input.id));
      if (exercise.kind !== "mcq") throw new StudyError("Select a multiple-choice exercise.");
      const attemptId = id.parse(input.attemptId);
      const choices = z.array(z.number().int().nonnegative()).length(exercise.questions.length).parse(input.choices);
      if (choices.some((choice, index) => choice >= exercise.questions[index].options.length)) throw new StudyError("Choose a valid answer.");
      const now = new Date();
      const attempt: Attempt = {
        _id: attemptId, studentId: user._id, exerciseId: exercise._id, exercise, startedAt: now, submittedAt: now,
        choices, answers: [], revision: 0, score: choices.filter((choice, index) => choice === exercise.questions[index].answer).length,
      };
      await store.attempts.updateOne({ _id: attemptId, studentId: user._id, exerciseId: exercise._id }, { $setOnInsert: attempt }, { upsert: true });
      return json({ id: attemptId });
    }
    case "saveDraft":
    case "submitTheory": {
      const attemptId = id.parse(input.id);
      const draft = draftInput.parse(input);
      const attempt = await store.attempts.findOne({ _id: attemptId, studentId: user._id, "exercise.kind": "theory" });
      if (!attempt || !attempt.deadline) throw new StudyError("Attempt not found.", 404);
      const submit = input.action === "submitTheory";
      if (attempt.submittedAt) {
        if (submit) return json({ attempt: attemptForStudent(attempt), serverNow: Date.now() });
        throw new StudyError("This attempt has already been submitted.", 409);
      }
      const now = new Date();
      const expired = +now >= +attempt.deadline;
      if (expired && !submit) throw new StudyError("Time has ended. Submit your saved answers.", 409);
      if (!expired && (draft.answers.length !== attempt.exercise.questions.length || draft.answers.some(item => item !== "" && !readAnswer(item)))) {
        throw new StudyError("The answer format is invalid.");
      }
      const answers = expired ? attempt.answers : draft.answers.map(item => item ? JSON.stringify(readAnswer(item)) : "");
      if (submit && !expired && !answers.some(answerText)) throw new StudyError("Write at least one answer before submitting.");
      const ai = submit && aiConfigured() && answers.some(answerText);
      const updated = await store.attempts.findOneAndUpdate({
        _id: attemptId, studentId: user._id, submittedAt: { $exists: false },
        revision: expired ? attempt.revision : draft.revision,
        ...(!expired && { deadline: { $gt: now } }),
      }, {
        $set: { answers, ...(submit && { submittedAt: now, ai: { status: ai ? "pending" : "unavailable" } }) },
        $inc: { revision: 1 },
        ...(submit && { $unset: { activeKey: "" } }),
      }, { returnDocument: "after" });
      if (!updated) {
        const latest = await store.attempts.findOne({ _id: attemptId, studentId: user._id });
        if (submit && latest?.submittedAt) return json({ attempt: attemptForStudent(latest), serverNow: Date.now() });
        throw new StudyError("This draft was updated on another device. Refresh before continuing.", 409);
      }
      if (ai) after(() => processFeedback(store, attemptId));
      return json({ attempt: attemptForStudent(updated), serverNow: Date.now() });
    }
    default: throw new StudyError("Unknown action.", 404);
  }
}
