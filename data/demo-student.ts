import { HOMEPAGE_VIDEOS } from "@/data/videos";

type PaperResource = {
  id: string;
  title: string;
} & (
  | { type: "video"; href: string }
  | { type: "article"; text: string }
);

export type StudentPaper = {
  id: string;
  code: string;
  title: string;
  description: string;
  resources: readonly PaperResource[];
};

export const DEMO_STUDENT = {
  id: "demo-student",
  firstName: "Ananya",
  lastName: "Rao",
  email: "ananya@example.com",
  initials: "AR",
  assignedPaperIds: ["aa"],
};

const auditVideos = HOMEPAGE_VIDEOS.filter(({ youtubeId }) =>
  ["NvslpOUDaHo", "nuK14eTQh44"].includes(youtubeId),
);

const papers: readonly StudentPaper[] = [
  {
    id: "aa",
    code: "AA",
    title: "Audit & Assurance",
    description: "Review audit case studies and prepare for your tutor’s practice exercises.",
    resources: [
      ...auditVideos.map(({ youtubeId, title }) => ({
        id: youtubeId,
        title,
        type: "video" as const,
        href: `https://www.youtube.com/watch?v=${youtubeId}`,
      })),
      {
        id: "reading-an-audit-case",
        type: "article",
        title: "How to read an audit case",
        text: "First, identify the claim the company is making. Write down what could be wrong and what evidence would help you check it. When you write your conclusion, link it back to the evidence you reviewed.",
      },
    ],
  },
];

export const ASSIGNED_PAPERS = papers.filter(({ id }) =>
  DEMO_STUDENT.assignedPaperIds.includes(id),
);
