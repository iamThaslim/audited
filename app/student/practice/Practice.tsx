"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { linkClass, panelClass, PortalHeading } from "@/components/demo/PortalUi";
import { WrittenAnswer } from "@/components/study/WrittenAnswer";
import { errorMessage, studyApi, useStudyData, useStudyUser } from "@/components/study/client";
import { Button } from "@/components/ui/Button";
import { aaTuitionPath } from "@/data/study/aa-tuition";
import type { attemptForStudent, exerciseForStudent } from "@/lib/study/model";

type Exercise = ReturnType<typeof exerciseForStudent>;
type Attempt = ReturnType<typeof attemptForStudent>;
type AttemptResponse = { attempt: Attempt; serverNow: number };

export default function Practice() {
  const query = useSearchParams();
  const attemptId = query.get("attempt");
  const exerciseId = query.get("exercise");
  const user = useStudyUser();
  return <section className="grid gap-5">
    <Link href={aaTuitionPath} className={linkClass}>← Tuition chapters</Link>
    {!user.enrolled ? <p className={panelClass}>Your tutor needs to assign AA before you can start.</p>
      : attemptId ? <AttemptView key={attemptId} id={attemptId} />
      : exerciseId ? <ExerciseView id={exerciseId} key={exerciseId} />
      : <p className={panelClass}>Choose a set of workout questions from a Tuition chapter.</p>}
  </section>;
}

function ExerciseView({ id }: { id: string }) {
  const router = useRouter();
  const { data, error } = useStudyData<{ exercise: Exercise; activeId?: string }>("student?exercise=" + encodeURIComponent(id));
  const token = useRef<string>(null);
  const [busy, setBusy] = useState(false);
  const [issue, setIssue] = useState("");
  async function act(input: Record<string, unknown>) {
    setBusy(true); setIssue("");
    try {
      const result = await studyApi<{ id: string }>("student", { ...input, id });
      router.push("/student/practice?attempt=" + result.id);
    } catch (error) { setIssue(errorMessage(error)); setBusy(false); }
  }
  if (error) return <p role="alert">{error}</p>;
  if (!data) return <p>Loading questions…</p>;
  const { exercise, activeId } = data;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    token.current ??= crypto.randomUUID();
    void act({ action: "submitMcq", attemptId: token.current,
      choices: exercise.questions.map((_, index) => Number(fields.get("answer-" + index))) });
  }
  return <>
    <PortalHeading title={exercise.title}>{exercise.count} {exercise.count === 1 ? "question" : "questions"} · {exercise.marks} marks</PortalHeading>
    {exercise.kind === "mcq" ? <form onSubmit={submit} className="grid gap-5">
      {exercise.questions.map((question, index) => "options" in question && <fieldset key={index} className={panelClass}>
        <legend className="px-2 font-semibold">{index + 1}. {question.prompt}</legend>
        {question.options.map((option, choice) => <label key={choice} className="mt-2 flex items-start gap-2 text-sm">
          <input type="radio" name={"answer-" + index} value={choice} required className="mt-1 accent-primary" /> {option}
        </label>)}
      </fieldset>)}
      <Button type="submit" className="w-fit" disabled={busy}>Submit answers</Button>
    </form> : <>
      {exercise.questions.map((question, index) => "marks" in question && <article key={index} className={panelClass}>
        <p className="mb-2 text-sm text-muted-foreground">Question {index + 1} · {question.marks} marks</p>
        <h2 className="whitespace-pre-wrap font-semibold">{question.prompt}</h2>
        {question.modelAnswer && <details className="mt-3"><summary className="cursor-pointer text-primary-hover">Study the model answer</summary>
          <p className="mt-2 whitespace-pre-wrap text-sm/6">{question.modelAnswer}</p></details>}
      </article>)}
      {activeId ? <Button href={"/student/practice?attempt=" + activeId} className="w-fit">Continue writing</Button>
        : <Button type="button" disabled={busy} className="w-fit" onClick={() => void act({ action: "startTheory" })}>Write it ({exercise.marks * 2} min)</Button>}
    </>}
    {issue && <p role="alert" className="text-red-700">{issue}</p>}
  </>;
}

function AttemptView({ id }: { id: string }) {
  const [poll, setPoll] = useState(false);
  const { data, setData, error } = useStudyData<AttemptResponse>("student?attempt=" + encodeURIComponent(id), poll ? 5000 : 0);
  useEffect(() => {
    const timer = window.setTimeout(() => setPoll(data?.attempt.ai?.status === "pending"), 0);
    return () => window.clearTimeout(timer);
  }, [data?.attempt.ai?.status]);
  if (error && !data) return <p role="alert">{error}</p>;
  if (!data) return <p>Loading your attempt…</p>;
  if (!data.attempt.submittedAt) return <TimedEditor initial={data} onSubmit={setData} />;
  const { attempt } = data;
  return <>
    <PortalHeading title={attempt.exercise.title}>{attempt.score !== undefined ? "Score " + attempt.score + " / " + attempt.exercise.marks : "Your answers were submitted."}</PortalHeading>
    {attempt.exercise.questions.map((question, index) => <article key={index} className={panelClass}>
      <h2 className="mb-3 whitespace-pre-wrap font-semibold">{index + 1}. {question.prompt}</h2>
      {"options" in question ? <div className="grid gap-1 text-sm">
        <p>Your answer: {question.options[attempt.choices?.[index] ?? -1]}</p>
        {question.answer !== undefined && <p>Correct answer: {question.options[question.answer]}</p>}
        <p>{question.explanation}</p>
      </div> : <>
        {attempt.answers[index] ? <WrittenAnswer initial={attempt.answers[index]} disabled label={"Submitted answer " + (index + 1)} onChange={() => {}} /> : <p className="text-sm text-muted-foreground">No answer submitted.</p>}
        {question.modelAnswer && <details className="mt-3"><summary className="cursor-pointer font-medium">Model answer</summary><p className="mt-2 whitespace-pre-wrap text-sm/6">{question.modelAnswer}</p></details>}
      </>}
    </article>)}
    {attempt.exercise.kind === "theory" && <>
      <section className={panelClass}><h2 className="font-semibold">AI practice feedback</h2>
        <p className="mt-2 whitespace-pre-wrap text-sm/6">{attempt.ai?.status === "ready" ? attempt.ai.text : attempt.ai?.status === "pending" ? "Feedback is being prepared." : "AI feedback is unavailable."}</p></section>
      <section className={panelClass}><h2 className="font-semibold">Tutor feedback</h2>
        {attempt.feedback ? <><p className="mt-2 font-medium">{attempt.feedback.marks} / {attempt.exercise.marks}</p><p className="mt-2 whitespace-pre-wrap">{attempt.feedback.text}</p></> : <p className="mt-2 text-sm">Awaiting tutor review.</p>}</section>
    </>}
  </>;
}

function TimedEditor({ initial, onSubmit }: { initial: AttemptResponse; onSubmit: (result: AttemptResponse) => void }) {
  const { attempt, serverNow } = initial;
  const latest = useRef(attempt.answers);
  const revision = useRef(attempt.revision);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState(attempt.answers);
  const [remaining, setRemaining] = useState(() => Math.max(0, Math.ceil((new Date(attempt.deadline!).getTime() - serverNow) / 1000)));
  const [status, setStatus] = useState("All changes saved");
  const [issue, setIssue] = useState("");
  const [busy, setBusy] = useState(false);
  const deadline = new Date(attempt.deadline!).getTime();
  useEffect(() => {
    const timeOrigin = performance.now();
    const timer = window.setInterval(() => {
      setRemaining(Math.max(0, Math.ceil((deadline - serverNow - (performance.now() - timeOrigin)) / 1000)));
    }, 250);
    return () => { window.clearInterval(timer); clearTimeout(timeout.current); };
  }, [deadline, serverNow]);

  function changed(answer: string) {
    latest.current = latest.current.map((previous, item) => item === index ? answer : previous);
    setAnswers(latest.current);
    setStatus("Saving…");
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => {
      saveQueue.current = saveQueue.current.then(async () => {
        try {
          const result = await studyApi<AttemptResponse>("student", { action: "saveDraft", id: attempt.id, answers: latest.current, revision: revision.current });
          revision.current = result.attempt.revision;
          setStatus("All changes saved");
          setIssue("");
        } catch (error) { setStatus("Draft could not be saved"); setIssue(errorMessage(error)); }
      });
    }, 650);
  }
  async function submit() {
    setBusy(true); clearTimeout(timeout.current); setIssue("");
    try {
      await saveQueue.current;
      const result = await studyApi<AttemptResponse>("student", { action: "submitTheory", id: attempt.id, answers: latest.current, revision: revision.current });
      onSubmit(result);
    } catch (error) { setIssue(errorMessage(error)); setBusy(false); }
  }
  const question = attempt.exercise.questions[index];
  return <>
    <div className="flex flex-wrap items-start justify-between gap-4">
      <PortalHeading title={attempt.exercise.title}>Question {index + 1} of {attempt.exercise.count}</PortalHeading>
      <div className="text-right"><p role="timer" className="font-mono text-lg font-semibold">{Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")} left</p>
        <p role="status" className="text-xs text-muted-foreground">{remaining ? status : "Time ended. Submit your saved work."}</p></div>
    </div>
    {"scenario" in question && <div className="grid gap-4 lg:grid-cols-[1fr_1.25fr]">
      <section className={panelClass}><h2 className="mb-2 font-semibold">Scenario</h2><p className="whitespace-pre-wrap text-sm/6">{question.scenario || "Read the question to begin."}</p></section>
      <section className="grid gap-3"><h2 className="whitespace-pre-wrap font-semibold">{question.prompt}</h2><p className="text-sm text-muted-foreground">{question.marks} marks</p>
        <WrittenAnswer key={index} initial={answers[index]} disabled={!remaining || busy} label={"Answer question " + (index + 1)} onChange={changed} /></section>
    </div>}
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" disabled={index === 0 || busy} onClick={() => setIndex(index - 1)}>Previous</Button>
      <Button type="button" variant="outline" disabled={index + 1 === attempt.exercise.count || busy} onClick={() => setIndex(index + 1)}>Next</Button>
      <Button type="button" disabled={busy} onClick={() => void submit()}>{busy ? "Submitting…" : "Submit answers"}</Button>
    </div>
    {issue && <p role="alert" className="text-red-700">{issue}</p>}
  </>;
}
