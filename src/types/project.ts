export type ProjectKind = "case-study" | "archive";

export type ProjectCategory =
  | "Full-Stack"
  | "Frontend"
  | "Tooling"
  | "Backend"
  | "PWA";

export interface ProjectSection {
  heading: string;
  body: string[];
  bullets?: string[];
}

export interface Project {
  slug: string;
  title: string;
  tagline: string;
  period: string;
  role: string;
  kind: ProjectKind;
  featured: boolean;
  categories: ProjectCategory[];
  stack: string[];
  status: string;
  logo?: string;
  previewImage?: string;
  links: {
    github?: string;
    live?: string;
  };
  /** Present on deep case-study projects */
  caseStudy?: {
    metrics?: { label: string; value: string; tone?: "accent" | "warm" }[];
    context: string;
    problem: string;
    approach: ProjectSection[];
    outcomes: string[];
    notes?: string;
  };
}

