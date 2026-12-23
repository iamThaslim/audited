"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { fieldClass, panelClass } from "@/components/demo/PortalUi";
import { Button } from "@/components/ui/Button";
import type { Profile, Role } from "@/lib/study/model";

export async function studyApi<T>(path: string, input?: unknown): Promise<T> {
  const options = input instanceof FormData ? { method: "POST", body: input }
    : input === undefined ? { cache: "no-store" as const }
    : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) };
  const response = await fetch("/api/study/" + path, options);
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error ?? "Something went wrong. Try again.");
  return result as T;
}

export function useStudyData<T>(path: string, interval = 0) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  useEffect(() => {
    if (!path) return;
    let mounted = true;
    let busy = false;
    async function refresh() {
      if (busy) return;
      busy = true;
      try {
        const result = await studyApi<T>(path);
        if (mounted) { setData(result); setError(""); }
      } catch (error) {
        if (mounted) setError(errorMessage(error));
      } finally { busy = false; }
    }
    void refresh();
    const timer = interval ? window.setInterval(refresh, interval) : undefined;
    return () => { mounted = false; window.clearInterval(timer); };
  }, [path, interval]);
  return { data, setData, error };
}

export const errorMessage = (error: unknown) => error instanceof Error ? error.message : "Something went wrong.";

const User = createContext<Profile | null>(null);

export function useStudyUser() { return useContext(User)!; }

export function StudySession({ role, children }: { role: Role; children: ReactNode }) {
  const { data, error } = useStudyData<{ user: Profile | null }>("account");
  const login = role === "tutor" ? "/admin/login" : "/login";
  if (error) return <p role="alert" className={panelClass}>{error}</p>;
  if (!data) return <p role="status" className={panelClass}>Checking your session…</p>;
  if (data.user?.role !== role) return (
    <div className={panelClass}><p className="mb-3">Sign in to access this area.</p><Button href={login}>Sign in</Button></div>
  );
  return <User.Provider value={data.user}>{children}</User.Provider>;
}

export function SignOut() {
  const user = useStudyUser();
  const router = useRouter();
  const [error, setError] = useState("");
  return <>
    <Button type="button" variant="outline" onClick={async () => {
      try {
        await studyApi("account", { action: "logout" });
        router.replace(user.role === "tutor" ? "/admin/login" : "/login");
        router.refresh();
      } catch (error) { setError(errorMessage(error)); }
    }}>Sign out</Button>
    {error && <p role="alert">{error}</p>}
  </>;
}

export function StudyLogin({ role }: { role: Role }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await studyApi("account", { action: "login", role, email: form.get("email"), password: form.get("password") });
      router.replace(role === "tutor" ? "/admin" : "/student");
      router.refresh();
    } catch (error) {
      setError(errorMessage(error));
      setBusy(false);
    }
  }
  return <form onSubmit={submit} className="grid gap-4">
    <label className="grid gap-1 text-sm font-medium">Email address<input name="email" type="email" required autoComplete="username" className={fieldClass} /></label>
    <label className="grid gap-1 text-sm font-medium">Password<input name="password" type="password" required autoComplete="current-password" className={fieldClass} /></label>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <Button type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</Button>
    <Link href={role === "tutor" ? "/login" : "/admin/login"} className="text-center text-sm text-primary-hover">
      {role === "tutor" ? "Student sign in" : "Tutor sign in"}
    </Link>
  </form>;
}
