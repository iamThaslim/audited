import type { ReactNode } from "react";
import { notesWatermark } from "@/lib/notes-watermark";

export function WatermarkedNotes({ children }: { children: ReactNode }) {
  return (
    <div className="relative print:hidden">
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-center bg-size-[320px_auto] sm:bg-size-[420px_auto]"
        style={{ backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(notesWatermark())}")` }}
      />
    </div>
  );
}
