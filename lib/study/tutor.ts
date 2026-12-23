import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { z } from "zod";
import { aiConfigured, processFeedback } from "./ai";
import type { StudyDb } from "./db";
import { json, StudyError } from "./http";
import { exerciseSummary, type Chapter, type Exercise, type Resource } from "./model";
import { hashPassword } from "./password.mjs";
import { chapterInput, exerciseInput, id, password, resourceInput, studentInput, youtubeUrl } from "./validation";

export async function tutorRead(store: StudyDb, query: URLSearchParams) {
  const attemptId = query.get("attempt");
  if (attemptId) {
    const attempt = await store.attempts.findOne({ _id: id.parse(attemptId), submittedAt: { $exists: true } });
    if (!attempt) throw new StudyError("Submission not found.", 404);
    return json({ attempt, student: await store.accounts.findOne({ _id: attempt.studentId }, { projection: { name: 1, email: 1 } }) });
  }

  const [students, chapters, resources, exercises, progress, attempts] = await Promise.all([
    store.accounts.find({ role: "student" }, { projection: { name: 1, email: 1, enrolled: 1 } }).sort({ name: 1 }).toArray(),
    store.chapters.find().sort({ number: 1 }).toArray(),
    store.resources.find().toArray(),
    store.exercises.find().toArray(),
    store.progress.find().toArray(),
    store.attempts.find({ submittedAt: { $exists: true } }, {
      projection: { studentId: 1, submittedAt: 1, score: 1, "exercise.title": 1, "exercise.kind": 1, "feedback.marks": 1, "ai.status": 1 },
    }).sort({ submittedAt: -1 }).limit(200).toArray(),
  ]);
  return json({ students, chapters, resources, exercises, progress, attempts, liveAi: aiConfigured() });
}

async function saveRecord<T extends { _id: string }>(collection: {
  insertOne(value: T): Promise<unknown>;
  replaceOne(filter: { _id: string }, value: T): Promise<{ matchedCount: number }>;
}, record: T, updating: boolean) {
  if (updating) {
    if (!(await collection.replaceOne({ _id: record._id }, record)).matchedCount) throw new StudyError("Record not found.", 404);
  } else await collection.insertOne(record);
  return json({ id: record._id });
}

export async function tutorWrite(store: StudyDb, input: Record<string, unknown>) {
  switch (input.action) {
    case "createStudent": {
      const { password, ...student } = studentInput.parse(input);
      const studentId = randomUUID();
      await store.accounts.insertOne({ ...student, _id: studentId, passwordHash: await hashPassword(password), role: "student", version: 0 });
      return json({ id: studentId }, 201);
    }
    case "editStudent": {
      const studentId = id.parse(input.id);
      const values = z.object({ enrolled: z.boolean().optional(), password: password.optional() })
        .refine(value => value.enrolled !== undefined || value.password !== undefined).parse(input);
      const updated = await store.accounts.updateOne({ _id: studentId, role: "student" }, {
        $set: {
          ...(values.enrolled !== undefined && { enrolled: values.enrolled }),
          ...(values.password && { passwordHash: await hashPassword(values.password) }),
        },
        ...(values.password && { $inc: { version: 1 } }),
      });
      if (!updated.matchedCount) throw new StudyError("Student not found.", 404);
      return json({ id: studentId });
    }
    case "saveChapter": {
      const { id, ...data } = chapterInput.parse(input);
      return saveRecord<Chapter>(store.chapters, { ...data, _id: id ?? randomUUID() }, Boolean(id));
    }
    case "saveResource": {
      const { id, ...data } = resourceInput.parse(input);
      if (!(await store.chapters.findOne({ _id: data.chapterId }))) throw new StudyError("Chapter not found.", 404);
      if (data.kind === "video" && !youtubeUrl(data.content)) throw new StudyError("Enter a valid YouTube link.");
      if (id && !(await store.resources.findOne({ _id: id, kind: { $in: ["markdown", "video"] } }))) {
        throw new StudyError("Editable resource not found.", 404);
      }
      return saveRecord<Resource>(store.resources, { ...data, _id: id ?? randomUUID() }, Boolean(id));
    }
    case "publishResource": {
      const resourceId = id.parse(input.id);
      const published = z.boolean().parse(input.published);
      if (!(await store.resources.updateOne({ _id: resourceId }, { $set: { published } })).matchedCount) {
        throw new StudyError("Resource not found.", 404);
      }
      return json({ id: resourceId });
    }
    case "saveExercise": {
      const { id, ...data } = exerciseInput.parse(input);
      if (!(await store.chapters.findOne({ _id: data.chapterId }))) throw new StudyError("Chapter not found.", 404);
      if (id && !(await store.exercises.findOne({ _id: id, chapterId: data.chapterId, kind: data.kind }))) {
        throw new StudyError("Exercise not found in this chapter.", 404);
      }
      return saveRecord<Exercise>(store.exercises, { ...data, _id: id ?? randomUUID() }, Boolean(id));
    }
    case "feedback": {
      const attemptId = id.parse(input.id);
      const attempt = await store.attempts.findOne({ _id: attemptId, submittedAt: { $exists: true }, "exercise.kind": "theory" });
      if (!attempt) throw new StudyError("Written submission not found.", 404);
      const marks = z.number().min(0).max(exerciseSummary(attempt.exercise).marks).parse(input.marks);
      const text = z.string().trim().min(1).max(12000).parse(input.text);
      await store.attempts.updateOne({ _id: attemptId }, { $set: { feedback: { marks, text, at: new Date() } } });
      return json({ id: attemptId });
    }
    case "retryAi": {
      if (!aiConfigured()) throw new StudyError("AI feedback has not been configured.", 409);
      const attemptId = id.parse(input.id);
      const updated = await store.attempts.updateOne({
        _id: attemptId, submittedAt: { $exists: true }, "exercise.kind": "theory", "ai.status": { $ne: "ready" },
        $or: [{ "ai.startedAt": { $exists: false } }, { "ai.startedAt": { $lt: new Date(Date.now() - 120000) } }],
      }, { $set: { ai: { status: "pending" } } });
      if (!updated.matchedCount) throw new StudyError("Feedback is already running or available.", 409);
      after(() => processFeedback(store, attemptId));
      return json({ id: attemptId });
    }
    default: throw new StudyError("Unknown action.", 404);
  }
}
