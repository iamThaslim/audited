type FooterItem = {
  label: string;
  href?: string;
};

type FooterGroup = {
  title: string;
  items: FooterItem[];
};

export const FOOTER_COURSES = [
  {
    title: "Cyber security course",
    image: "/images/footer-cyber-security.webp",
  },
  {
    title: "Social media marketing course",
    image: "/images/footer-social-media.webp",
  },
  {
    title: "Datascience Courses",
    image: "/images/footer-data-science.webp",
  },
];

export const FOOTER_GROUPS: FooterGroup[][] = [
  [
    {
      title: "IT Certifications",
      items: [
        { label: "Amazon AWS" },
        { label: "AWS cloud Practitioner" },
        { label: "Microsoft Azure" },
        { label: "Kubernetes" },
      ],
    },
    {
      title: "Company",
      items: [
        { label: "About Us", href: "/#about" },
        { label: "Tutor list" },
        { label: "Career" },
        { label: "Success Stories" },
        { label: "Support" },
      ],
    },
  ],
  [
    {
      title: "In-demand Careers",
      items: [
        { label: "Data Scientist" },
        { label: "Cloud Engineer" },
        { label: "Cyber security" },
        { label: "UI-UX Designer" },
      ],
    },
    {
      title: "Others",
      items: [
        { label: "Courses" },
        { label: "Affiliation Program" },
        { label: "Blog List" },
        { label: "Blog Detail" },
        { label: "Subscriptions" },
      ],
    },
  ],
];

export const FOOTER_LEGAL: FooterItem[] = [
  { label: "Privacy Policy" },
  { label: "Terms & Conditions" },
];
