"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { type Project } from "@/types/project";
import { useI18n } from "@/components/layout/LocaleProvider";

export interface ProjectRowProps {
  project: Project;
}

export function ProjectRow({ project }: ProjectRowProps): React.ReactElement {
  const { t } = useI18n();
  const isCaseStudy = project.kind === "case-study";

  const content = (
    <div className="group flex flex-col justify-between gap-2 border-b border-border py-4 transition-colors sm:flex-row sm:items-baseline sm:gap-6">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <h3 className="text-base font-medium tracking-tight text-foreground transition-colors group-hover:text-accent">
            {project.title}
          </h3>
          {!isCaseStudy && (
            <span className="font-mono text-[11px] text-muted-foreground">
              {t("projects.archiveBadge")}
            </span>
          )}
        </div>
        <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
          {project.tagline}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3 font-mono text-xs tabular-nums text-muted-foreground">
        <span>{project.period}</span>
        <ArrowUpRight
          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </div>
    </div>
  );

  if (isCaseStudy) {
    return (
      <Link href={`/projects/${project.slug}`} className="block">
        {content}
      </Link>
    );
  }

  const externalUrl = project.links.live ?? project.links.github;
  if (externalUrl) {
    return (
      <a href={externalUrl} target="_blank" rel="noopener noreferrer" className="block">
        {content}
      </a>
    );
  }

  return <div>{content}</div>;
}

