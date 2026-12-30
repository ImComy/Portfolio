export interface CertificationEntry {
  id: string;
  title: string;
  issuer: string;
  institutionLogo: string;
  date: string;
  duration: string;
  credentialId?: string;
  pdfPath?: string;
  previewImage?: string;
  featured: boolean;
  category: "Full-Stack" | "Backend" | "Frontend" | "Security" | "Design" | "Foundations";
  story: string;
  learned: string[];
}

export const certifications: CertificationEntry[] = [
  {
    id: "mern-job-profile",
    title: "MERN Stack Developer (Job Profile)",
    issuer: "Mahara Tech · ITI",
    institutionLogo: "/certificates/logos/mahara-tech.svg",
    date: "Oct 2026",
    duration: "27h 1m · 4 Months",
    credentialId: "lCEGwMPaU7",
    pdfPath: "/certificates/mern-stack-developer.pdf",
    previewImage: "/certificates/previews/mern-stack-developer.png",
    featured: true,
    category: "Full-Stack",
    story:
      "Completed the 4-month ITI Mahara-Tech MERN Stack Developer job profile track to tie together frontend architecture, Node/Express APIs, MongoDB modeling, and web security into one cohesive full-stack workflow.",
    learned: [
      "End-to-end MERN architecture connecting React state with Express REST APIs and MongoDB.",
      "Database schema design, indexing fundamentals, and aggregation pipelines.",
      "Secure authentication, clean code organization, and OWASP-aware backend practices.",
    ],
  },
  {
    id: "nodejs-complete",
    title: "The Complete Node.js Course (RESTful Web Services, Express & MongoDB)",
    issuer: "Mahara Tech · ITI",
    institutionLogo: "/certificates/logos/mahara-tech.svg",
    date: "Oct 2026",
    duration: "8h 5m",
    credentialId: "O2Km8O8XqX",
    pdfPath: "/certificates/nodejs-complete.pdf",
    previewImage: "/certificates/previews/nodejs-complete.png",
    featured: true,
    category: "Backend",
    story:
      "Took this deep-dive to formalize my backend patterns in Node.js and Express while building RESTful services for Modaresy and StudySync.",
    learned: [
      "Designing modular Express routers, middleware pipelines, and centralized error handling.",
      "Structuring Mongoose models, validation, and authentication/authorization guards.",
      "Building predictable RESTful contracts ready for frontend consumption.",
    ],
  },
  {
    id: "react-js",
    title: "React JS",
    issuer: "Mahara Tech · ITI",
    institutionLogo: "/certificates/logos/mahara-tech.svg",
    date: "Aug 2026",
    duration: "6h 25m",
    credentialId: "npfMccuNqu",
    pdfPath: "/certificates/react-js.pdf",
    previewImage: "/certificates/previews/react-js.png",
    featured: true,
    category: "Frontend",
    story:
      "Solidified core React mental models—component composition, hooks lifecycle, and predictable state updates—supporting production UI work at Mot7km and Modaresy.",
    learned: [
      "Component composition, custom hooks, and clean state boundaries.",
      "Avoiding unnecessary re-renders and structuring scalable feature folders.",
      "Integrating asynchronous REST data cleanly into interactive UIs.",
    ],
  },
  {
    id: "owasp-top-10",
    title: "OWASP Top 10 (Web) 2021",
    issuer: "Mahara Tech · ITI",
    institutionLogo: "/certificates/logos/mahara-tech.svg",
    date: "Oct 2026",
    duration: "2h 30m",
    credentialId: "Q9DbMkHYBQ",
    pdfPath: "/certificates/owasp-top-10.pdf",
    previewImage: "/certificates/previews/owasp-top-10.png",
    featured: false,
    category: "Security",
    story:
      "Studied the OWASP Top 10 web security risks to make sure every auth flow, API endpoint, and client-side form I ship handles validation and access control safely.",
    learned: [
      "Preventing Broken Access Control, Injection, and XSS across full-stack apps.",
      "Securing session tokens, headers, and input sanitization boundaries.",
      "Thinking defensively about misconfigurations and dependency hygiene.",
    ],
  },
  {
    id: "database-fundamentals",
    title: "Database Fundamentals",
    issuer: "Mahara Tech · ITI",
    institutionLogo: "/certificates/logos/mahara-tech.svg",
    date: "Oct 2026",
    duration: "2h 47m",
    credentialId: "OxTUazhYM4",
    pdfPath: "/certificates/database-fundamentals.pdf",
    previewImage: "/certificates/previews/database-fundamentals.png",
    featured: false,
    category: "Backend",
    story:
      "Strengthened relational database modeling and normalization principles alongside my university CS coursework and .NET SQL Server projects.",
    learned: [
      "Entity-relationship modeling, normalization, and foreign-key integrity.",
      "Writing clear SQL queries, joins, and index-aware lookups.",
    ],
  },
  {
    id: "intro-mongodb",
    title: "Introduction to MongoDB",
    issuer: "Mahara Tech · ITI",
    institutionLogo: "/certificates/logos/mahara-tech.svg",
    date: "Oct 2026",
    duration: "1h 8m",
    credentialId: "J06rNgmwJi",
    pdfPath: "/certificates/intro-mongodb.pdf",
    previewImage: "/certificates/previews/intro-mongodb.png",
    featured: false,
    category: "Backend",
    story:
      "Focused on document-oriented data modeling patterns to complement relational SQL thinking in MERN stack applications.",
    learned: [
      "Choosing between embedded documents and references for query performance.",
      "CRUD operations, indexing, and aggregation basics in MongoDB.",
    ],
  },
  {
    id: "clean-code",
    title: "The Principles of Writing Clean Code",
    issuer: "Mahara Tech · ITI",
    institutionLogo: "/certificates/logos/mahara-tech.svg",
    date: "Oct 2026",
    duration: "1h 15m",
    credentialId: "FaWVfwKcsB",
    pdfPath: "/certificates/clean-code.pdf",
    previewImage: "/certificates/previews/clean-code.png",
    featured: false,
    category: "Foundations",
    story:
      "Reinforced naming clarity, small single-responsibility functions, and maintainable abstractions across growing TypeScript codebases.",
    learned: [
      "Writing self-documenting functions with shallow nesting and clear boundaries.",
      "Refactoring duplication without over-engineering premature abstractions.",
    ],
  },
  {
    id: "freelancing-basics",
    title: "Freelancing Basics",
    issuer: "Mahara Tech · ITI",
    institutionLogo: "/certificates/logos/mahara-tech.svg",
    date: "Aug 2024",
    duration: "3h 8m",
    credentialId: "9kqKAx06Da",
    pdfPath: "/certificates/freelancing-basics.pdf",
    previewImage: "/certificates/previews/freelancing-basics.png",
    featured: false,
    category: "Foundations",
    story:
      "Completed early in my journey to understand client scoping, milestone estimation, and professional communication.",
    learned: [
      "Scoping deliverables clearly and managing client expectations.",
      "Structuring proposals, timelines, and hand-off documentation.",
    ],
  },
  {
    id: "frontend-summer",
    title: "Front-End Developer Comprehensive Course",
    issuer: "Summer Intensive",
    institutionLogo: "/certificates/logos/summer-intensive.svg",
    date: "2024",
    duration: "165 Hours",
    featured: false,
    category: "Frontend",
    story:
      "A 165-hour intensive summer program focused on advanced responsive web design, modern JavaScript engineering, and UI component frameworks.",
    learned: [
      "Responsive layout systems, CSS architecture, and cross-browser accessibility.",
      "Modern ESNext JavaScript patterns and component-driven UI engineering.",
    ],
  },
  {
    id: "uiux-summer",
    title: "UI/UX Designer Comprehensive Course",
    issuer: "Summer Intensive",
    institutionLogo: "/certificates/logos/summer-intensive.svg",
    date: "2024",
    duration: "165 Hours",
    featured: false,
    category: "Design",
    story:
      "A 165-hour intensive design track covering user-centered design methodologies, wireframing, prototyping, and modern design systems in Figma.",
    learned: [
      "User research, information architecture, and interactive Figma prototyping.",
      "Building scalable design systems and tokens that translate cleanly to code.",
    ],
  },
];

export function getFeaturedCertifications(): CertificationEntry[] {
  return certifications.filter((c) => c.featured);
}

export function getCertificationById(id: string): CertificationEntry | undefined {
  return certifications.find((c) => c.id === id);
}
