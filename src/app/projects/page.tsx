import React from "react";
import type { Metadata } from "next";
import { projects } from "@/data/projects";
import { profile } from "@/data/profile";
import { ProjectIndexFilter } from "@/features/projects/ProjectIndexFilter";

export const metadata: Metadata = {
  title: "Projects",
  description: `Case studies and archived software builds by ${profile.shortName}.`,
  alternates: {
    canonical: `${profile.siteUrl}/projects`,
  },
};

export default function ProjectsPage(): React.ReactElement {
  return (
    <div className="mx-auto max-w-editorial px-5 pb-12 pt-24 sm:px-8 sm:pt-28 lg:px-10">
      <header className="mb-10 space-y-2.5">
        <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          Projects
        </h1>
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
          Selected web platforms, browser extensions, and offline-first tools — structured case
          studies on top, smaller archive builds below.
        </p>
      </header>

      <ProjectIndexFilter projects={projects} />
    </div>
  );
}

