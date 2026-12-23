"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

const inputClass =
  "h-11 w-full rounded-lg border border-border bg-surface px-3 text-base placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:h-9 sm:text-sm";

export function LoginForm() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <form action={() => setSubmitted(true)} className="grid gap-4">
      <div className="grid gap-2">
        <label htmlFor="email" className="text-sm/5 font-medium">
          Email address<span aria-hidden="true">*</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          placeholder="Enter your email address"
          required
          className={inputClass}
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor="password" className="text-sm/5 font-medium">
          Password<span aria-hidden="true">*</span>
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          required
          className={inputClass}
        />
      </div>

      <Button type="submit" className="h-11 w-full rounded-lg sm:h-9">
        Sign in to Audited
      </Button>

      <p
        role="status"
        className={submitted ? "text-center text-sm/5 text-muted-foreground" : "sr-only"}
      >
        {submitted ? "Student sign-in is not available yet." : ""}
      </p>
    </form>
  );
}
