export interface NavItem {
  label: string;
  href: string;
  hasDropdown?: boolean;
}

export const SITE_BRAND = {
  name: "Audited",
  tagline: "ACCA India Mentorship",
};

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Mentors", href: "/mentors" },
];

export interface HeroFeatureCard {
  id: string;
  title: string;
  kind: "pace" | "mentor" | "practice";
}

export const HERO_CONTENT = {
  headline: "Learn AA from an experienced Auditor & Tutor",
  description:
    "ACCA-qualified, ex-EY, and teaching ACCA since 2015. Faculty notes, an ACCA-style practice platform, video lessons and hands-on practical audit training, all in one place.",
  primaryCta: {
    label: "Explore Courses",
    href: "#papers",
  },
  secondaryCta: {
    label: "Request Callback",
    href: "#contact",
  },
  floatingBadgeText: "Explore More  •  Explore More  •  Explore More  •  ",
  featureCards: [
    {
      id: "pace",
      title: "Learn at Your Pace",
      kind: "pace",
    },
    {
      id: "mentor",
      title: "Expert-Led Courses",
      kind: "mentor",
    },
    {
      id: "practice",
      title: "Accessible & Structured Learning",
      kind: "practice",
    },
  ] satisfies HeroFeatureCard[],
};

export interface StatItem {
  id: string;
  value: number;
  suffix: string;
  label: string;
}

export const STATS_ITEMS: StatItem[] = [
  {
    id: "experience",
    value: 11,
    suffix: "+",
    label: "Years in ACCA Education",
  },
  {
    id: "peak-pass-rate",
    value: 100,
    suffix: "%",
    label: "Pass Rate in Top Batches",
  },
  {
    id: "batch-consistency",
    value: 90,
    suffix: "%+",
    label: "Consistent Batch Pass Rate",
  },
  {
    id: "placements",
    value: 90,
    suffix: "%",
    label: "Corporate Firm Placements",
  },
];

export const STUDENT_EMPLOYERS = [
  "EY",
  "PwC",
  "KPMG",
  "Deloitte",
  "Grant Thornton",
  "RSM",
  "Crowe",
  "BDO",
  "Mazars",
];

export interface ValueCardItem {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: "checklist" | "growth" | "users" | "trophy";
}

export const VALUES_CONTENT = {
  eyebrow: "MORE THAN A CLASSROOM",
  heading: "Your complete audit learning ecosystem",
  description:
    "Everything an Audit student needs: exam-focused preparation with practical exposure.",
  cta: {
    label: "Learn More",
    href: "#about",
  },
  cards: [
    {
      id: "structured-learning",
      number: "1.",
      title: "Faculty Learning Resources",
      description:
        "Comprehensive faculty materials, structured study resources and concise pocket notes that simplify complex auditing concepts and support effective revision.",
      icon: "checklist",
    },
    {
      id: "continuous-growth",
      number: "2.",
      title: "ACCA-Style Practice Environment",
      description:
        "A simulated practice platform to get familiar with computer-based exams, practise questions and build the confidence to tackle exam requirements.",
      icon: "growth",
    },
    {
      id: "education-for-everyone",
      number: "3.",
      title: "Topic-Wise Video Lessons",
      description:
        "Short, focused video lectures that reinforce classroom learning and help you brush up on topics whenever you need to.",
      icon: "users",
    },
    {
      id: "results-that-matter",
      number: "4.",
      title: "Practical Audit Training",
      description:
        "Topic-wise practical modules: work with audit documentation and prepare professional working papers in an interactive, simulated audit software environment.",
      icon: "trophy",
    },
    {
      id: "assessment-and-accountability",
      number: "5.",
      title: "Homework & Continuous Assessment",
      description:
        "Access assignments, submit homework, practise questions and stay accountable through a structured learning and assessment process.",
      icon: "trophy",
    },
  ] satisfies ValueCardItem[],
};

export const TUTOR_ABOUT_CONTENT = {
  eyebrow: "ABOUT",
  name: "Ms. Safna HB, ACCA",
  credentials: "ACCA Qualified | Audit & Assurance Educator | Practical Learning Advocate",
  paragraphs: [
    "With over 11 years of experience in ACCA education, I have dedicated my professional journey to helping students understand, apply, and excel in the world of accounting and auditing.",
    "An ACCA-qualified professional with a Bachelor's degree in Commerce from Mahatma Gandhi University, Kerala, my journey began with professional experience at EY (Ernst & Young), one of the world's leading professional services firms.",
  ],
  highlights: [
    "11+ Years Teaching ACCA",
    "Ex-EY Audit Experience",
    "MGU Kerala Commerce Graduate",
    "Practical CBE-Focused Training",
  ],
  storyParagraphs: [
    "After building real-world audit and assurance foundations at EY (Ernst & Young), Ms. Safna HB transitioned into full-time ACCA mentorship in 2015 with a clear mission: bridge the gap between textbook standards and how audit actually works inside corporate firms.",
    "Over the past decade, her structured offline classes, practical case walkthroughs, and exam-technique coaching have helped batches consistently achieve 90%+ pass rates—including 100% pass results across multiple cohorts—and launch careers at leading accounting and corporate firms.",
  ],
  ctaLabel: "Read my story",
  imageSrc: "/images/mentor-portrait.jpg",
  imageAlt: "Ms. Safna HB, ACCA — Lead Audit & Assurance Educator",
};
