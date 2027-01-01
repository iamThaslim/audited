"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  Database,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  Unlock,
  Users,
} from "lucide-react";
import { ChapterEditor, type ChapterRow } from "./ChapterEditor";
import { PlannerEditor } from "./PlannerEditor";
import { StudentProgress, type AttemptRow } from "./StudentProgress";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface LoginRow {
  id: string;
  username: string;
  name: string;
  active: boolean;
  totalAttempts?: number;
  avgSecAPercent?: number | null;
}

interface PaperRow {
  _id: string;
  code: string;
  eyebrow: string;
  title: string;
  description: string;
  active: boolean;
}

export function AdminDashboardClient({
  adminName,
  adminUsername,
}: {
  adminName: string;
  adminUsername: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"students" | "mentors" | "attempts" | "curriculum" | "planner">(
    "students"
  );
  const [students, setStudents] = useState<LoginRow[]>([]);
  const [plannerDirty, setPlannerDirty] = useState(false);
  const [mentors, setMentors] = useState<LoginRow[]>([]);
  const isMentorTab = tab === "mentors";
  const logins = isMentorTab ? mentors : students;
  const loginRole = isMentorTab ? "MENTOR" : "STUDENT";
  const [attempts, setAttempts] = useState<AttemptRow[]>([]);

  const [chapters, setChapters] = useState<ChapterRow[]>([]);
  const [editingChapter, setEditingChapter] = useState<ChapterRow | "new" | null>(null);
  const [papers, setPapers] = useState<PaperRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Create login form
  const [newUsername, setNewUsername] = useState("");
  const [newName, setNewName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [creatingLogin, setCreatingLogin] = useState(false);

  // Create paper form
  const [paperCode, setPaperCode] = useState("");
  const [paperEyebrow, setPaperEyebrow] = useState("");
  const [paperTitle, setPaperTitle] = useState("");
  const [paperDesc, setPaperDesc] = useState("");
  const [creatingPaper, setCreatingPaper] = useState(false);

  // Password reset state
  const [resetId, setResetId] = useState<string | null>(null);
  const [resetPasswordVal, setResetPasswordVal] = useState("");

  const loadAll = useCallback(async () => {
    try {
      const [sRes, aRes, cRes, pRes] = await Promise.all([
        fetch("/api/admin/students"),
        fetch("/api/admin/attempts"),
        fetch("/api/admin/chapters"),
        fetch("/api/admin/papers"),
      ]);
      const [sData, aData, cData, pData] = await Promise.all([
        sRes.json(),
        aRes.json(),
        cRes.json(),
        pRes.json(),
      ]);
      setStudents(sData.students || []);
      setMentors(sData.mentors || []);
      setAttempts(aData.attempts || []);
      setChapters(cData.chapters || []);
      setPapers(pData.papers || []);
    } catch {
      setErrorMsg("Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/students").then((r) => r.json()),
      fetch("/api/admin/attempts").then((r) => r.json()),
      fetch("/api/admin/chapters").then((r) => r.json()),
      fetch("/api/admin/papers").then((r) => r.json()),
    ])
      .then(([sData, aData, cData, pData]) => {
        if (!active) return;
        setStudents(sData.students || []);
        setMentors(sData.mentors || []);
        setAttempts(aData.attempts || []);
        setChapters(cData.chapters || []);
        setPapers(pData.papers || []);
      })
      .catch(() => {
        if (active) setErrorMsg("Failed to load dashboard data.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleCreateLogin(e: FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    setCreatingLogin(true);

    try {
      const res = await fetch("/api/admin/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: loginRole,
          username: newUsername,
          name: newName,
          password: newPassword,
          allowedPaperCodes: papers.map((p) => p.code),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to create login");
      } else {
        const login = isMentorTab ? data.mentor : data.student;
        setStatusMsg(`Created ${isMentorTab ? "mentor" : "student"} login for ${login.name} (${login.username}).`);
        setNewUsername("");
        setNewName("");
        setNewPassword("");
        await loadAll();
      }
    } finally {
      setCreatingLogin(false);
    }
  }

  async function toggleLoginActive(id: string, current: boolean) {
    const response = await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role: loginRole, active: !current }),
    });
    if (!response.ok) {
      setErrorMsg("Could not update login status.");
      return;
    }
    await loadAll();
  }

  async function handleResetPassword(id: string) {
    if (resetPasswordVal.length < 6) {
      setErrorMsg("New password must be at least 6 characters.");
      return;
    }
    const res = await fetch("/api/admin/students", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role: loginRole, password: resetPasswordVal }),
    });
    if (res.ok) {
      setStatusMsg("Password updated.");
      setResetId(null);
      setResetPasswordVal("");
    } else {
      setErrorMsg("Could not update the password.");
    }
  }

  async function toggleChapterLock(id: string, current: boolean) {
    setErrorMsg("");
    setStatusMsg("");
    try {
      const response = await fetch("/api/admin/chapters", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isUnlocked: !current }),
      });
      if (!response.ok) throw new Error();
      await loadAll();
    } catch {
      setErrorMsg("Could not change chapter access.");
    }
  }

  async function handleCreatePaper(e: FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setStatusMsg("");
    setCreatingPaper(true);
    try {
      const res = await fetch("/api/admin/papers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: paperCode,
          eyebrow: paperEyebrow,
          title: paperTitle,
          description: paperDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to add paper");
      } else {
        setStatusMsg(`Added paper ${data.paper.code}.`);
        setPaperCode("");
        setPaperEyebrow("");
        setPaperTitle("");
        setPaperDesc("");
        await loadAll();
      }
    } finally {
      setCreatingPaper(false);
    }
  }

  async function handleSyncSeed() {
    setStatusMsg("");
    setErrorMsg("");
    const res = await fetch("/api/admin/seed", { method: "POST" });
    const data = await res.json();
    if (res.ok) {
      setStatusMsg(
        `Synced AA March 2027 bank (${data.result.secACount} Sec A cases, ${data.result.secBCount} Sec B questions).`
      );
      await loadAll();
    } else {
      setErrorMsg(data.error || "Seed failed");
    }
  }

  const activeStudents = students.filter((s) => s.active).length;
  const secAAttempts = attempts.filter((a) => a.sectionType === "A");
  const avgOverall =
    secAAttempts.length > 0
      ? Math.round(
          secAAttempts.reduce(
            (acc, a) => acc + (a.maxScore > 0 ? (a.score / a.maxScore) * 100 : 0),
            0
          ) / secAAttempts.length
        )
      : 0;

  return (
    <div className="min-h-screen bg-[#f5f7fc]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="text-lg font-bold tracking-tight text-foreground">
              Audit<span className="text-primary">Ed</span>
            </span>
            <span className="rounded-full bg-primary-10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-primary">
              ADMIN PANEL
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/portal"
              className="inline-flex h-9 items-center rounded-md border border-border bg-surface px-3 text-xs font-medium text-foreground hover:border-primary/40 hover:text-primary"
            >
              View Student Portal
            </Link>
            <div className="hidden text-right sm:block">
              <p className="text-xs font-semibold text-foreground">{adminName}</p>
              <p className="font-mono text-[10px] text-muted-foreground">
                {adminUsername}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-muted-foreground hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1280px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* KPI Row */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs font-medium text-muted-foreground">
              Total Students
            </p>
            <p className="mt-2 text-3xl font-bold text-foreground">
              {students.length}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs font-medium text-muted-foreground">
              Active Logins
            </p>
            <p className="mt-2 text-3xl font-bold text-emerald-600">
              {activeStudents}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs font-medium text-muted-foreground">
              Total Submissions
            </p>
            <p className="mt-2 text-3xl font-bold text-foreground">
              {attempts.length}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs font-medium text-muted-foreground">
              Avg Section A Score
            </p>
            <p className="mt-2 text-3xl font-bold text-primary">
              {avgOverall}%
            </p>
          </div>
        </div>

        {statusMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "students", label: "Students & Logins", icon: Users },
                { id: "mentors", label: "Mentor Logins", icon: BookOpen },
                { id: "attempts", label: "Student Progress", icon: CheckCircle2 },
                { id: "curriculum", label: "Chapters & Papers", icon: BookOpen },
                { id: "planner", label: "Study Planner", icon: CalendarCheck },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === tab) return;
                  if (tab === "planner" && plannerDirty && !window.confirm("Discard unsaved planner changes?")) return;
                  setPlannerDirty(false);
                  setTab(item.id);
                  setNewUsername("");
                  setNewName("");
                  setNewPassword("");
                  setResetId(null);
                  setResetPasswordVal("");
                  setStatusMsg("");
                  setErrorMsg("");
                }}
                className={cn(
                  "inline-flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors cursor-pointer",
                  tab === item.id
                    ? "bg-primary text-white"
                    : "bg-surface text-muted-foreground hover:bg-primary-10 hover:text-primary"
                )}
              >
                <item.icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleSyncSeed()}
          >
            <Database className="h-3.5 w-3.5" />
            <span>Sync AA Question Bank</span>
          </Button>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-border bg-surface p-10 text-center text-sm text-muted-foreground">
            Loading dashboard...
          </div>
        ) : null}

        {!loading && (tab === "students" || isMentorTab) && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateLogin}
              className="space-y-4 rounded-2xl border border-border bg-surface p-6 lg:col-span-4"
            >
              <h2 className="text-base font-bold text-foreground">
                Create {isMentorTab ? "Mentor" : "Student"} Login
              </h2>
              <p className="text-xs text-muted-foreground">
                {isMentorTab
                  ? "Mentors can view student progress and written answers. Share their username and password privately."
                  : "Share the Student ID and password directly with your student."}
              </p>

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                  {isMentorTab ? "Username" : "Student ID / Username"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={isMentorTab ? "Mentor username" : "e.g. AA2027-002"}
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder={isMentorTab ? "Mentor name" : "Student name"}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted-foreground">
                  Password (min 6 chars)
                </label>
                <input
                  type="text"
                  required
                  minLength={6}
                  placeholder="e.g. Batch@2027"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border px-3 text-sm outline-none focus:border-primary"
                />
              </div>

              <Button
                type="submit"
                disabled={creatingLogin}
                className="w-full"
              >
                <Plus className="h-4 w-4" />
                <span>
                  {creatingLogin ? "Creating..." : isMentorTab ? "Create Mentor" : "Create Student"}
                </span>
              </Button>
            </form>

            <div className="overflow-hidden rounded-2xl border border-border bg-surface lg:col-span-8">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-border bg-theme-muted text-xs font-semibold text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">{isMentorTab ? "Username" : "Student ID"}</th>
                      <th className="px-4 py-3">Name</th>
                      {!isMentorTab && <th className="px-4 py-3">Attempts</th>}
                      {!isMentorTab && <th className="px-4 py-3">Avg Sec A</th>}
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logins.map((st) => (
                      <tr
                        key={st.id}
                        className="border-b border-border/60 last:border-0"
                      >
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-foreground">
                          {st.username}
                        </td>
                        <td className="px-4 py-3">{st.name}</td>
                        {!isMentorTab && <td className="px-4 py-3">{st.totalAttempts}</td>}
                        {!isMentorTab && <td className="px-4 py-3 font-semibold text-primary">
                          {st.avgSecAPercent != null
                            ? `${st.avgSecAPercent}%`
                            : "—"}
                        </td>}
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                              st.active
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-600"
                            )}
                          >
                            {st.active ? "Active" : "Disabled"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setResetId(resetId === st.id ? null : st.id);
                                setResetPasswordVal("");
                              }}
                              className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs hover:bg-theme-muted cursor-pointer"
                            >
                              <KeyRound className="h-3 w-3" />
                              Reset
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void toggleLoginActive(st.id, st.active)
                              }
                              className="rounded border border-border px-2 py-1 text-xs hover:bg-theme-muted cursor-pointer"
                            >
                              {st.active ? "Disable" : "Enable"}
                            </button>
                          </div>
                          {resetId === st.id && (
                            <div className="mt-2 flex items-center justify-end gap-2">
                              <input
                                type="text"
                                placeholder="New password"
                                value={resetPasswordVal}
                                onChange={(e) =>
                                  setResetPasswordVal(e.target.value)
                                }
                                className="h-7 w-32 rounded border border-border px-2 text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => void handleResetPassword(st.id)}
                                className="h-7 rounded bg-primary px-2.5 text-xs font-semibold text-white cursor-pointer"
                              >
                                Save
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                    {logins.length === 0 && (
                      <tr>
                        <td
                        colSpan={isMentorTab ? 4 : 6}
                          className="px-4 py-8 text-center text-sm text-muted-foreground"
                        >
                          No {isMentorTab ? "mentors" : "students"} yet. Create one using the form.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ATTEMPTS */}
        {!loading && tab === "planner" && <PlannerEditor onDirtyChange={setPlannerDirty} />}

        {!loading && tab === "attempts" && (
          <StudentProgress attempts={attempts} />
        )}

        {/* TAB 3: CHAPTERS & PAPERS */}
        {!loading && tab === "curriculum" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-3 rounded-2xl border border-border bg-surface p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-foreground">AA March 2027 Chapters</h2>
                <button type="button" onClick={() => setEditingChapter("new")}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white">
                  <Plus size={16} /> Add chapter
                </button>
              </div>
              {editingChapter && (
                <ChapterEditor
                  chapter={editingChapter === "new" ? undefined : editingChapter}
                  onClose={() => setEditingChapter(null)}
                  onSave={async () => {
                    setErrorMsg("");
                    setStatusMsg("Chapter saved.");
                    await loadAll();
                  }}
                />
              )}
              <div className="divide-y divide-border">
                {chapters.map((ch) => (
                  <div
                    key={ch._id}
                    className="flex flex-wrap items-center justify-between gap-3 py-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-foreground">
                        {ch.number}. {ch.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {ch.syllabusCode}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {[ch.hasNotes && "Notes", ch.hasSectionA && "Section A", ch.hasSectionB && "Section B"]
                          .filter(Boolean).join(" · ") || "No materials yet"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setEditingChapter(ch)}
                        className="cursor-pointer rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-primary hover:bg-theme-muted">
                        Manage content
                      </button>
                      <button
                        type="button"
                        aria-label={(ch.isUnlocked ? "Lock" : "Unlock") + " chapter " + ch.number}
                        onClick={() =>
                          void toggleChapterLock(ch._id, ch.isUnlocked)
                        }
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer",
                          ch.isUnlocked
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        )}
                      >
                        {ch.isUnlocked ? (
                          <>
                            <Unlock className="h-3.5 w-3.5" /> Unlocked
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" /> Locked
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4 rounded-2xl border border-border bg-surface p-6 lg:col-span-5">
              <h2 className="text-base font-bold text-foreground">
                Manage ACCA Papers
              </h2>
              <div className="space-y-2">
                {papers.map((p) => (
                  <div
                    key={p._id}
                    className="rounded-xl border border-border bg-theme-muted p-3"
                  >
                    <p className="font-mono text-[11px] font-semibold text-primary">
                      {p.code} · {p.eyebrow}
                    </p>
                    <p className="text-sm font-bold text-foreground">
                      {p.title}
                    </p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleCreatePaper}
                className="space-y-3 border-t border-border pt-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Add New Paper
                </p>
                <input
                  type="text"
                  required
                  placeholder="Code (e.g. FR-M27)"
                  value={paperCode}
                  onChange={(e) => setPaperCode(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Eyebrow (e.g. ACCA FINANCIAL REPORTING)"
                  value={paperEyebrow}
                  onChange={(e) => setPaperEyebrow(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  placeholder="Title (e.g. FR March 2027 Session)"
                  value={paperTitle}
                  onChange={(e) => setPaperTitle(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border px-3 text-sm"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Short description"
                  value={paperDesc}
                  onChange={(e) => setPaperDesc(e.target.value)}
                  className="w-full rounded-lg border border-border p-2.5 text-sm"
                />
                <Button
                  type="submit"
                  disabled={creatingPaper}
                  className="w-full"
                >
                  {creatingPaper ? "Adding..." : "Add Paper"}
                </Button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
