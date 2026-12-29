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
    <div className="group flex flex-col justify-between gap-4 rounded-xl border border-border/80 bg-surface/40 p-5 transition-all duration-200 hover:border-foreground/25 hover:bg-surface-elevated/80 sm:flex-row sm:items-center sm:gap-6">
      <div className="flex min-w-0 flex-1 items-start gap-4">
        {project.logo && (
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated p-2 shadow-sm">
            <img
              src={project.logo}
              alt=""
              aria-hidden="true"
              width={28}
              height={28}
              className="h-full w-full object-contain"
            />
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="font-serif text-xl font-medium tracking-tight text-foreground transition-colors group-hover:text-accent">
              {project.title}
            </h3>
            <span className="font-mono text-[11px] text-accent">
              {isCaseStudy ? project.status : t("projects.archiveBadge")}
            </span>
          </div>

          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
            {project.tagline}
          </p>

          <p className="font-mono text-xs text-muted-foreground/85">
            {project.stack.join(" · ")}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/60 pt-3 font-mono text-xs tabular-nums text-muted-foreground sm:border-t-0 sm:pt-0">
        <span>{project.period}</span>
        <ArrowUpRight
          className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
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
