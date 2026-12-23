export interface ExperienceEntry {
  company: string;
  role: string;
  period: string;
  summary: string;
  highlight?: string;
}

export interface ProfileData {
  name: string;
  shortName: string;
  handle: string;
  domain: string;
  siteUrl: string;
  location: string;
  role: string;
  education: string;
  bio: string;
  email: string;
  cvPath: string;
  links: {
    github: string;
    linkedin: string;
  };
  experience: ExperienceEntry[];
  languages: { name: string; level: string }[];
}

export const profile: ProfileData = {
  name: "Ahmed El-Shazly Mohamed Abbas",
  shortName: "Ahmed El-Shazly",
  handle: "ImComy",
  domain: "imcomy.dev",
  siteUrl: "https://imcomy.dev",
  location: "Ismailia, Egypt",
  role: "MERN Stack Developer · UI/UX Designer",
  education: "B.Sc. Computer Science, Suez Canal University (2023–2027)",
  bio: "I design and build clean, reliable web applications, browser extensions, and offline-first tools. Currently studying Computer Science at Suez Canal University and shipping frontend systems at Mot7km and Modaresy.",
  email: "ahmedcomy74@gmail.com",
  cvPath: "/Ahmed-CV.pdf",
  links: {
    github: "https://github.com/ImComy",
    linkedin: "https://linkedin.com/in/ahmed-elshazly",
  },
  experience: [
    {
      company: "Modaresy",
      role: "Lead Frontend Developer",
      period: "May 2024 – Present",
      summary:
        "Tutoring platform startup. Built authentication flows, video tutor profiles, WhatsApp integration, and modular REST API integrations.",
      highlight: "3rd place & 15,000 EGP — Creativa Ismailia Hackathon",
    },
    {
      company: "Mot7km",
      role: "Frontend Developer & UI/UX Designer",
      period: "May 2024 – Present",
      summary:
        "Translating Figma design systems into responsive, accessible production interfaces.",
    },
  ],
  languages: [
    { name: "Arabic", level: "Native" },
    { name: "English", level: "C1" },
    { name: "German", level: "B1" },
  ],
};

