import { type MetadataRoute } from "next";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { certifications } from "@/data/certifications";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: profile.siteUrl,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${profile.siteUrl}/projects`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${profile.siteUrl}/partnerships`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${profile.siteUrl}/certifications`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${profile.siteUrl}/diary`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  const projectRoutes: MetadataRoute.Sitemap = projects
    .filter((p) => p.kind === "case-study")
    .map((p) => ({
      url: `${profile.siteUrl}/projects/${p.slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  const partnershipRoutes: MetadataRoute.Sitemap = profile.experience.map((p) => ({
    url: `${profile.siteUrl}/partnerships/${p.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const certificationRoutes: MetadataRoute.Sitemap = certifications.map((c) => ({
    url: `${profile.siteUrl}/certifications/${c.id}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [
    ...staticRoutes,
    ...projectRoutes,
    ...partnershipRoutes,
    ...certificationRoutes,
  ];
}

