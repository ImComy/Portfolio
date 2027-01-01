export interface ExperienceEntry {
  slug: "modaresy" | "mot7km";
  company: string;
  role: string;
  period: string;
  summary: string;
  highlight?: string;
  liveUrl?: string;
  caseStudySlug?: string;
  highlights: string[];
  stack: string[];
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
  phone: string;
  cvPath: string;
  links: {
    github: string;
    linkedin: string;
    facebook: string;
    instagram: string;
    discord: string;
    telegram: string;
    whatsapp: string;
    codeforces: string;
    leetcode: string;
  };
  experience: ExperienceEntry[];
  languages: { name: string; level: string }[];
}

export const profile: ProfileData = {
  name: "Ahmed El-Shazly Mohamed Abbas",
  shortName: "Ahmed El-Shazly",
  handle: "ImComy",
  domain: "Comy",
  siteUrl: "https://imcomy.vercel.app",
  location: "Ismailia, Egypt",
  role: "MERN Stack Developer · UI/UX Designer",
  education: "B.Sc. Computer Science, Suez Canal University (2023–2027)",
  bio: "I design and build clean, reliable web applications, browser extensions, and offline-first tools. Currently studying Computer Science at Suez Canal University and shipping frontend systems at Mot7km and Modaresy.",
  email: "ahmedcomy74@gmail.com",
  phone: "+20 103 013 7541",
  cvPath: "/Ahmed-CV.pdf",
  links: {
    github: "https://github.com/ImComy",
    linkedin: "https://www.linkedin.com/in/ahmedelshazly74/",
    facebook: "https://www.facebook.com/ImComy/",
    instagram: "https://www.instagram.com/im_comy/",
    discord: "https://discord.com/users/713394083179135026",
    telegram: "https://t.me/ImComy",
    whatsapp: "https://wa.me/201030137541",
    codeforces: "https://codeforces.com/profile/Im_Comy",
    leetcode: "https://leetcode.com/u/ImComy/",
  },
  experience: [
    {
      slug: "modaresy",
      company: "Modaresy",
      role: "Lead Frontend Developer",
      period: "May 2024 – Present",
      summary:
        "Tutoring platform startup. Built authentication flows, video tutor profiles, WhatsApp integration, and modular REST API integrations.",
      highlight: "3rd place & 15,000 EGP — Creativa Ismailia Hackathon",
      caseStudySlug: "modaresy",
      highlights: [
        "Role-based auth & onboarding",
        "Video tutor profiles",
        "WhatsApp booking hand-off",
      ],
      stack: ["React", "TypeScript", "Tailwind CSS", "REST APIs", "Auth"],
    },
    {
      slug: "mot7km",
      company: "Mot7km",
      role: "Frontend Developer & UI/UX Designer",
      period: "May 2024 – Present",
      summary:
        "Translating Figma design systems into responsive, accessible production interfaces.",
      liveUrl: "https://mot7km.store/",
      highlights: [
        "Figma design systems",
        "Responsive component architecture",
        "Accessible production UI",
      ],
      stack: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Figma"],
    },
  ],
  languages: [
    { name: "Arabic", level: "Native" },
    { name: "English", level: "C1" },
    { name: "German", level: "B1" },
  ],
};

export function getPartnershipBySlug(slug: string): ExperienceEntry | undefined {
  return profile.experience.find((entry) => entry.slug === slug);
}

