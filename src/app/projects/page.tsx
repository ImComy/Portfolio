import React from "react";
import type { Metadata } from "next";
import { profile } from "@/data/profile";
import { ProjectsView } from "@/features/projects/ProjectsView";

export const metadata: Metadata = {
  title: "Projects",
  description: `Case studies and archived software builds by ${profile.shortName}.`,
  alternates: {
    canonical: `${profile.siteUrl}/projects`,
  },
};

export default function ProjectsPage(): React.ReactElement {
  return <ProjectsView />;
}
