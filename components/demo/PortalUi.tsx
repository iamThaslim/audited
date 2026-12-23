import { type ReactNode } from "react";

export const fieldClass = "min-w-0 rounded-lg border border-border bg-surface px-3 py-2 text-sm/6 focus-visible:outline-2 focus-visible:outline-primary";
export const panelClass = "rounded-xl border border-border bg-surface p-5 sm:p-6";
export const linkClass = "w-fit rounded-sm text-sm font-medium text-primary-hover underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-primary";

export function PortalHeading({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="grid gap-2">
      <h1 className="text-2xl/8 font-semibold">{title}</h1>
      {children && <p className="text-sm/6 text-muted-foreground">{children}</p>}
    </header>
  );
}
