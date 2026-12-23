import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCaseStudyProjects, getProjectBySlug } from "@/data/projects";
import { profile } from "@/data/profile";
import { CaseStudyLayout } from "@/features/projects/CaseStudyLayout";

interface ProjectPageProps {
  params: { slug: string };
}

export function generateStaticParams(): { slug: string }[] {
  return getCaseStudyProjects().map((project) => ({ slug: project.slug }));
}

export function generateMetadata({ params }: ProjectPageProps): Metadata {
  const project = getProjectBySlug(params.slug);
  if (!project || project.kind !== "case-study") {
    return { title: "Project not found" };
  }

  return {
    title: project.title,
    description: project.tagline,
    alternates: {
      canonical: `${profile.siteUrl}/projects/${project.slug}`,
    },
    openGraph: {
      title: `${project.title} · ${profile.shortName}`,
      description: project.tagline,
      url: `${profile.siteUrl}/projects/${project.slug}`,
      type: "article",
    },
  };
}

export default function ProjectDetailPage({ params }: ProjectPageProps): React.ReactElement {
  const project = getProjectBySlug(params.slug);

  if (!project || project.kind !== "case-study") {
    notFound();
  }

  return <CaseStudyLayout project={project} />;
}

