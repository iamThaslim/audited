# Project Guide & Architecture Plan

This document defines the architecture, design tokens, conventions, and phased roadmap for the **Audited ACCA Coaching Platform**. The first client demo runs locally at ₹0. Production hosting and services will be chosen after client approval.

> Note: Keep `AGENTS.md` untouched—it is managed by Next.js (`experimental.agentFeedback`).

---

## 1. Roles & Core Product Rules

- **Two roles for the demo and production**
  1. `ADMIN` (ACCA Teacher / Platform Owner)
     - Issues and manages student email and password credentials in production.
     - Dynamically creates and manages any number of ACCA papers (not locked to one paper) and assigns access to students.
     - Imports practice questions from `.xlsx` workbooks.
     - Manages YouTube video links, testimonials, and Contact Us inquiries.
     - Views student progress, scores, and topic weakness analytics.
  2. `STUDENT`
     - Enters through a labeled demo option during the walkthrough and signs in with tutor-issued credentials in production.
     - Opens assigned papers, watches linked YouTube lessons, reads articles, completes practice questions and Audit Lab exercises, and reviews feedback.
     - Uses prepared hints in the demo and live AI support once a production provider is selected.

---

## 2. Tech Stack

- **Framework:** Next.js 16 (App Router, React 19, TypeScript, Tailwind CSS v4)
- **Animations:** `motion` (`motion/react`, Framer Motion v12+, wrapped in `"use client"` components with `MotionConfig reducedMotion="user"`)
- **Icons & Utilities:** `lucide-react`, `clsx`, `tailwind-merge`
- **Local demo:** Next.js development server, fictional seed data, `localStorage` for demo records, and `sessionStorage` for the active demo role.
- **Excel import:** Browser-side `.xlsx` parsing and a validation preview. Candidate libraries include `read-excel-file`, `exceljs`, and `zod`.
- **Production options to evaluate after approval:** Vercel for hosting, Neon Postgres with Drizzle for shared storage, HTTP-only sessions for authentication, and Gemini with cached explanations for live AI. Compare free and paid options based on budget, expected student count, usage, and terms.

---

## 3. Design System & Figma Tokens

- **Primary / Corporate Color:** `#3981F6` (`--color-primary`)
- **Primary 10% Opacity:** `#3981F61A` (`--color-primary-10`)
- **Heading & Body Font:** `Geist` (`--font-geist-sans`)
- **Monospace Font:** `JetBrains Mono` (`--font-jetbrains-mono`)
- **Container Max Width:** `1280px` inside a `1440px` max frame (`horizontal-padding: 32px` on desktop, `16px` on mobile)
- **Section Measurements (Verified Section by Section):**
  - **Navbar:** `1440px` frame, `64px` height, `1px` bottom border, `1280px` inner row (`height: 38px`, `gap: 24px`), logo block (`~153px x 32px`, `gap: 12px`), nav menu (`h: 36px`, `gap: 4px`), right actions (`h: 38px`, `gap: 8px`).
  - **Hero:** `1440px` frame, `min-height: 676px` on desktop, `1280px` container, `gap: 48px`, `py-24` (`96px`) section spacing; Left column (`~688px`, `min-height: 484px`, `justify-between`, `py-4`), Right visual card (`~480px x 484px`, `border-color: #3981F61A`).

---

## 4. Folder Structure

```text
app/
├── (public)/              # Public pages (Home, About, Papers, Videos, Contact)
├── layout.tsx             # Geist + JetBrains Mono fonts, MotionConfig
└── globals.css            # Tailwind v4 @theme tokens & custom utilities
components/
├── ui/                    # Reusable UI primitives (Button, Card, Container, etc.)
├── motion/                # Reusable Framer Motion client wrappers
├── layout/                # Navbar, Footer
└── sections/              # Page sections built incrementally (HeroSection, etc.)
data/                      # Typed static data prior to DB integration
lib/                       # Shared helpers (cn, constants)
public/
├── images/                # Local/dummy illustrations & portraits
└── svg/                   # Custom SVGs
```

---

## 5. Phased Build Roadmap

1. **Stage 1 — Design System & Public Sections (Current):** Build section-by-section from Figma reference (Navbar + Hero first, then Stats, Values Split, Faculty/Papers Grid, CTA Banner, Footer, plus interactive Videos, Testimonials, Contact Us).
2. **Stage 2 — Homepage Review & Local Client Demo:** Share the homepage recording for review, then build and rehearse the tutor and student walkthrough below.
3. **Stage 3 — Production Foundation After Client Approval:** Confirm budget and expected usage, choose hosting and backend services, then build tutor-issued student sign-in, access control, shared storage, and deployment. Start with a clean production database.
4. **Stage 4 — Production Practice & AI:** Expand the practice engine, Audit Lab, Excel import, and tutor progress reporting. Connect live AI support once a provider is selected.

Maintain the [development budget](DEVELOPMENT_BUDGET.md) when adding, removing, or materially changing features. Update the affected estimate, cumulative totals, and change log in the same work.

---

## 6. Local Client Demo

Use one complete Audit & Assurance (AA) example with fictional students, resources, and submissions. Clearly label the demo views and prepared AI responses.

- **Tutor dashboard:** At `/admin`, assign AA to a sample student, add or edit a video and an article, and preview questions from a sample `.xlsx` workbook. Explain which rows need fixing and let the tutor import the valid rows.
- **Student portal:** Add **Enter student demo** at `/login`. Show the sample student's assigned AA paper, syllabus overview, videos, articles, and practice questions. Tutor edits appear in the student view in the same browser.
- **Audit Lab:** Provide one fictional audit case with evidence and a short working paper. Let the student submit it and review feedback, then let the tutor view the submission. Auto-score objective practice questions and show review guidance for written answers.
- **AI support preview:** Show prepared hints and explanations tied to the case and questions. The demo responses run locally.
- **Storage and reset:** Seed the frontend with fictional records. Save edits, assignments, answers, and submissions in `localStorage`. Keep the active demo role in `sessionStorage`. Provide a reset that restores the seed data. Linked YouTube videos require internet access during the walkthrough.

Rehearse the full workflow in one browser. Assign AA, add a resource, preview and import the workbook, enter the student demo, request a hint, submit the exercise, and review it in the tutor dashboard. Verify that edits survive a refresh, reset restores the sample data, and the walkthrough works at desktop and mobile widths.
