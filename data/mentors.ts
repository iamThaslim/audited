import type { MentorProfile } from "@/components/ui/MentorList";
import { TUTOR_ABOUT_CONTENT } from "@/data/site";

export const LEAD_MENTOR = {
  id: "safna-hb",
  name: TUTOR_ABOUT_CONTENT.name,
  role: "Lead Audit & Assurance Educator",
  initials: "SH",
  profileHref: "/mentors/safna-hb",
} satisfies MentorProfile;

export const HOMEPAGE_MENTORS: readonly MentorProfile[] = [
  LEAD_MENTOR,
  {
    id: "phillip-bothman",
    name: "Phillip Bothman",
    role: "Cyber security expert",
    tone: "sky",
    portrait: "/images/mentor-sample-phillip.webp",
    sample: true,
  },
  {
    id: "james-kenter",
    name: "James Kenter",
    role: "Marketing expert",
    tone: "blue",
    portrait: "/images/mentor-sample-james.webp",
    sample: true,
  },
  {
    id: "alena-lubin",
    name: "Alena Lubin",
    role: "Full-stack Developer",
    tone: "green",
    portrait: "/images/mentor-sample-alena.webp",
    sample: true,
  },
  {
    id: "cristofer-kenter",
    name: "Cristofer Kenter",
    role: "Product Designer",
    tone: "rose",
    portrait: "/images/mentor-sample-cristofer.webp",
    sample: true,
  },
  {
    id: "carter-saris",
    name: "Carter Saris",
    role: "Frontend Developer",
    tone: "amber",
    portrait: "/images/mentor-sample-carter.webp",
    sample: true,
  },
];
