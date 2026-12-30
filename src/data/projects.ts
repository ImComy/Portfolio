import { type Project } from "@/types/project";

export const projects: Project[] = [
  {
    slug: "studysync",
    title: "StudySync",
    logo: "/projects/logos/studysync.png",
    tagline:
      "University management system with AI-assisted assignment and schedule workflows.",
    period: "Ongoing",
    role: "Lead Developer (Graduation Project)",
    kind: "case-study",
    featured: true,
    categories: ["Full-Stack", "Frontend"],
    stack: ["Next.js", "TypeScript", "Node.js", "Express", "MongoDB", "Tailwind CSS"],
    status: "Graduation Project · In Progress",
    links: {
      github: "https://github.com/ImComy",
    },
    caseStudy: {
      context:
        "Senior graduation project at Suez Canal University (B.Sc. Computer Science, 2023–2027).",
      problem:
        "Students and teaching staff juggle schedules, assignment hand-ins, and course updates across scattered chat groups, spreadsheets, and noticeboards with no unified workflow.",
      approach: [
        {
          heading: "Unified academic workflows",
          body: [
            "Designed a single web workspace consolidating lecture timetables, assignment submissions, and department announcements behind clear role boundaries.",
          ],
          bullets: [
            "Role-aware views for students, faculty, and administrators.",
            "Predictable, low-friction UI built for fast daily check-ins rather than dense ERP forms.",
          ],
        },
        {
          heading: "AI-assisted scheduling & planning",
          body: [
            "Integrated AI-assisted helpers to streamline assignment organization, highlight schedule conflicts, and support student study planning without obscuring manual control.",
          ],
        },
      ],
      outcomes: [
        "Currently under active development as my 2023–2027 Computer Science capstone.",
        "Architected on the MERN stack with Next.js and TypeScript for clean iteration.",
      ],
    },
  },
  {
    slug: "subany",
    title: "SubAny",
    logo: "/projects/logos/subany.png",
    tagline:
      "Open-source browser extension dynamically locating, tracking, and parsing subtitles on any site.",
    period: "Sep – Oct 2026",
    role: "Creator & Maintainer",
    kind: "case-study",
    featured: true,
    categories: ["Tooling", "Frontend"],
    stack: ["WXT", "TypeScript", "Web Extensions API", "Subtitle Parsing"],
    status: "Open Source",
    links: {
      github: "https://github.com/ImComy/SubAny",
    },
    caseStudy: {
      context:
        "Open-source browser extension built with WXT to work across arbitrary video players instead of hardcoding a single streaming site.",
      problem:
        "Most subtitle utilities break outside one or two popular players, forcing language learners and researchers to switch tools whenever a site changes its DOM or uses a custom player.",
      approach: [
        {
          heading: "Site-agnostic subtitle tracking",
          body: [
            "Used WXT to structure content scripts, background messaging, and UI injection cleanly across modern browsers.",
          ],
          bullets: [
            "Dynamically locates and monitors active subtitle tracks and changing DOM nodes.",
            "Parses cues cleanly into structured records independent of the host player markup.",
          ],
        },
      ],
      outcomes: [
        "Released as an open-source WXT extension supporting arbitrary websites.",
        "Modular parser layer keeps host-site detection decoupled from cue rendering and export.",
      ],
    },
  },
  {
    slug: "classic-cipher-tool",
    title: "Classic Cipher Tool",
    logo: "/projects/logos/classic-cipher-tool.svg",
    tagline:
      "Offline-capable cryptography analysis PWA built for reliable client-side inspection.",
    period: "Jul – Aug 2026",
    role: "Solo Developer",
    kind: "case-study",
    featured: true,
    categories: ["PWA", "Frontend", "Tooling"],
    stack: ["React", "TypeScript", "Vite", "vite-plugin-pwa", "IndexedDB", "Tailwind CSS"],
    status: "Shipped PWA",
    links: {
      github: "https://github.com/ImComy/Classic-Cipher-Tool",
      live: "https://classic-cipher-tool.vercel.app",
    },
    caseStudy: {
      context:
        "Built as a lightweight, installable Progressive Web App for analyzing classical ciphers completely in the browser with no server dependency.",
      problem:
        "Classroom and CTF cryptography helpers are often ad-heavy single-page scripts that fail offline and discard previous analyses on refresh.",
      approach: [
        {
          heading: "Offline-first persistence",
          body: [
            "Paired vite-plugin-pwa with IndexedDB so the entire app shell installs locally and preserves user sessions without requiring a network connection or backend database.",
          ],
          bullets: [
            "Instant local cipher computation and analysis feedback.",
            "Clean, distraction-free UI focused on readability of transformed text and character counts.",
          ],
        },
      ],
      outcomes: [
        "Fully installable offline-capable PWA with client-side persistence via IndexedDB.",
        "Zero external API calls required during analysis.",
      ],
    },
  },
  {
    slug: "modaresy",
    title: "Modaresy",
    tagline:
      "Tutoring platform startup featuring auth, video tutor profiles, and WhatsApp integration.",
    period: "May 2024 – Present",
    role: "Lead Frontend Developer",
    kind: "case-study",
    featured: false,
    categories: ["Full-Stack", "Frontend"],
    stack: ["React", "Next.js", "TypeScript", "Tailwind CSS", "REST APIs"],
    status: "3rd Place · Creativa Ismailia Hackathon",
    links: {
      github: "https://github.com/ImComy/Modaresy",
      live: "https://modaresy-demo.com",
    },
    caseStudy: {
      context:
        "Student tutoring startup built for the Creativa Ismailia Hackathon, where the team placed 3rd and won 15,000 EGP.",
      problem:
        "Students looking for trusted tutors had to rely on fragmented word-of-mouth referrals, while tutors lacked a clean way to present video introductions and handle booking inquiries.",
      approach: [
        {
          heading: "Frontend architecture & booking flows",
          body: [
            "Led frontend architecture from authentication through tutor discovery, video profile pages, and direct WhatsApp booking hand-off.",
          ],
          bullets: [
            "Modular REST API integration layer separating network logic from UI components.",
            "Video tutor profile layouts tuned for quick evaluation on mobile networks.",
            "Direct WhatsApp integration matching how students and tutors already communicate.",
          ],
        },
      ],
      outcomes: [
        "Won 3rd place and 15,000 EGP at the Creativa Ismailia Hackathon.",
        "Shipped a responsive web app deployed on Vercel with clean modular API boundaries.",
      ],
    },
  },
  {
    slug: "donation-management-system",
    title: "Donation Management System",
    logo: "/projects/logos/donation-management-system.svg",
    tagline:
      ".NET & SQL Server relational backend and REST APIs built in a collaborative team repo.",
    period: "Dec 2025 – Feb 2026",
    role: "Backend Contributor (Team Project)",
    kind: "archive",
    featured: false,
    categories: ["Backend"],
    stack: [".NET", "C#", "SQL Server", "REST APIs"],
    status: "Completed",
    links: {
      github: "https://github.com/3AMI-Team/Donatation-Management-DotNet",
    },
  },
  {
    slug: "gymrat",
    title: "GymRat",
    logo: "/projects/logos/gymrat.svg",
    tagline:
      "Responsive fitness tracking UI engineered with Next.js and TypeScript.",
    period: "Jan 2025",
    role: "Frontend Developer",
    kind: "archive",
    featured: false,
    categories: ["Frontend"],
    stack: ["Next.js", "TypeScript", "Tailwind CSS"],
    status: "Completed",
    links: {
      github: "https://github.com/ImComy/GymRat",
      live: "https://gym-rat-nine.vercel.app/",
    },
  },
  {
    slug: "special-tic-tac-toe",
    title: "Special Tic-Tac-Toe",
    logo: "/projects/logos/special-tic-tac-toe.svg",
    tagline:
      "Real-time multiplayer React + Node.js/Express game with authentication and chat.",
    period: "Aug 2024",
    role: "Full-Stack Developer",
    kind: "archive",
    featured: false,
    categories: ["Full-Stack"],
    stack: ["React", "Node.js", "Express", "WebSockets", "Auth"],
    status: "Completed",
    links: {
      github: "https://github.com/ImComy/online-special-ttt",
      live: "https://ttt-secert-tjbp.vercel.app/",
    },
  },
];

export function getFeaturedProjects(): Project[] {
  return projects.filter((project) => project.featured);
}

export function getCaseStudyProjects(): Project[] {
  return projects.filter((project) => project.kind === "case-study");
}

export function getArchiveProjects(): Project[] {
  return projects.filter((project) => project.kind === "archive");
}

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

