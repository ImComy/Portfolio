import { profile } from "@/data/profile";

export function buildPersonJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${profile.siteUrl}/#person`,
        name: profile.name,
        alternateName: [
          "Comy",
          "ImComy",
          "imcomy",
          "Ahmed Elshazly",
          "Ahmed Shazly",
          "أحمد الشاذلي",
        ],
        url: profile.siteUrl,
        image: `${profile.siteUrl}/pfp.png`,
        email: `mailto:${profile.email}`,
        telephone: "+201030137541",
        jobTitle: "MERN Stack Developer & UI/UX Designer",
        description: profile.bio,
        address: {
          "@type": "PostalAddress",
          addressLocality: "Ismailia",
          addressCountry: "EG",
        },
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: "Suez Canal University",
        },
        sameAs: [
          profile.links.github,
          profile.links.linkedin,
          profile.links.facebook,
          profile.links.instagram,
          profile.links.discord,
          profile.links.telegram,
          profile.links.whatsapp,
          profile.links.codeforces,
          profile.links.leetcode,
        ],
        knowsLanguage: profile.languages.map((lang) => lang.name),
        knowsAbout: [
          "React",
          "Next.js",
          "TypeScript",
          "Node.js",
          "Express.js",
          "MongoDB",
          "Tailwind CSS",
          "UI/UX Design",
          "Progressive Web Apps",
          "Browser Extensions",
        ],
      },
      {
        "@type": "WebSite",
        "@id": `${profile.siteUrl}/#website`,
        name: `Comy — ${profile.shortName}`,
        alternateName: ["imcomy.vercel.app", "ImComy Portfolio", "Ahmed El-Shazly Portfolio"],
        url: profile.siteUrl,
        inLanguage: ["en", "ar"],
        author: { "@id": `${profile.siteUrl}/#person` },
      },
    ],
  };
}
