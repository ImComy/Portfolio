"use client";

import React from "react";
import { projects } from "@/data/projects";
import { ProjectIndexFilter } from "@/features/projects/ProjectIndexFilter";
import { useI18n } from "@/components/layout/LocaleProvider";

export function ProjectsHeader(): React.ReactElement {
  const { t } = useI18n();

  return (
    <header className="mb-10 space-y-2.5">
      <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
        {t("projects.pageTitle")}
      </h1>
      <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
        {t("projects.pageSubtitle")}
      </p>
    </header>
  );
}

export function ProjectsView(): React.ReactElement {
  return (
    <div className="mx-auto max-w-editorial px-5 pb-12 pt-24 sm:px-8 sm:pt-28 lg:px-10">
      <ProjectsHeader />
      <ProjectIndexFilter projects={projects} />
    </div>
  );
}

