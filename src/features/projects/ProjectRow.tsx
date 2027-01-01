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
  const hasBanner = Boolean(project.previewImage);

  const cardInner = (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface-elevated/75 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:shadow-md dark:bg-surface/65">
      {/* Subtle dot-grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35 dark:opacity-25"
        style={{
          backgroundImage: "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Banner when previewImage is provided */}
      {hasBanner && project.previewImage && (
        <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden border-b border-border bg-surface">
          <img
            src={project.previewImage}
            alt={project.title}
            width={640}
            height={360}
            className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      )}

      {/* Card Body */}
      <div className="relative flex flex-1 flex-col justify-between gap-3.5 p-5">
        <div className="space-y-2.5">
          {hasBanner ? (
            <>
              {/* Overlapping logo on banner edge (matching Home Partnerships/Work cards) */}
              <div className="flex items-end justify-between gap-3">
                {project.logo ? (
                  <div className="relative z-10 -mt-11 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated p-2 shadow-md">
                    <img
                      src={project.logo}
                      alt=""
                      aria-hidden="true"
                      width={32}
                      height={32}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <span />
                )}
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </div>

              <div>
                <h3 className="font-serif text-xl font-medium tracking-tight text-foreground transition-colors group-hover:text-accent">
                  {project.title}
                </h3>
                <p className="font-mono text-[10.5px] text-accent">
                  {isCaseStudy ? project.status : t("projects.archiveBadge")}
                </p>
              </div>
            </>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {project.logo && (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated p-2 shadow-sm">
                    <img
                      src={project.logo}
                      alt=""
                      aria-hidden="true"
                      width={26}
                      height={26}
                      className="h-full w-full object-contain"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="truncate font-serif text-lg font-medium tracking-tight text-foreground transition-colors group-hover:text-accent sm:text-xl">
                    {project.title}
                  </h3>
                  <p className="truncate font-mono text-[10.5px] text-accent">
                    {isCaseStudy ? project.status : t("projects.archiveBadge")}
                  </p>
                </div>
              </div>

              <ArrowUpRight
                className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </div>
          )}

          <p className="text-sm leading-relaxed text-muted-foreground">
            {project.tagline}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
          <div className="flex flex-wrap gap-1.5">
            {project.stack.slice(0, 3).map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-border/80 bg-surface/85 px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
              >
                {tech}
              </span>
            ))}
            {project.stack.length > 3 && (
              <span className="rounded-md border border-border/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground/80">
                +{project.stack.length - 3}
              </span>
            )}
          </div>

          <span className="font-mono text-[10.5px] tabular-nums text-muted-foreground">
            {project.period}
          </span>
        </div>
      </div>
    </div>
  );

  if (isCaseStudy) {
    return (
      <Link href={`/projects/${project.slug}`} className="block break-inside-avoid">
        {cardInner}
      </Link>
    );
  }

  const externalUrl = project.links.live ?? project.links.github;
  if (externalUrl) {
    return (
      <a
        href={externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block break-inside-avoid"
      >
        {cardInner}
      </a>
    );
  }

  return <div className="break-inside-avoid">{cardInner}</div>;
}
