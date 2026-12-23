import { profile } from "@/data/profile";

export function buildPersonJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    alternateName: profile.handle,
    url: profile.siteUrl,
    email: `mailto:${profile.email}`,
    jobTitle: "MERN Stack Developer & UI/UX Designer",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ismailia",
      addressCountry: "EG",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Suez Canal University",
    },
    sameAs: [profile.links.github, profile.links.linkedin],
    knowsLanguage: profile.languages.map((lang) => lang.name),
  };
}

