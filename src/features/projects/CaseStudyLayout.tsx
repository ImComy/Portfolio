"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { type Project } from "@/types/project";
import { DetailMetricsBar } from "@/components/ui/DetailMetricsBar";
import { Tag } from "@/components/ui/Tag";
import { Divider } from "@/components/ui/Divider";
import { useI18n } from "@/components/layout/LocaleProvider";

export interface CaseStudyLayoutProps {
  project: Project;
}

export function CaseStudyLayout({ project }: CaseStudyLayoutProps): React.ReactElement {
  const { t } = useI18n();
  const { caseStudy } = project;

  return (
    <article className="mx-auto max-w-editorial px-5 pb-12 pt-24 sm:px-8 sm:pt-28 lg:px-10">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
        <span>{t("projects.allProjectsBack")}</span>
      </Link>

      <header className="mt-8 space-y-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums text-muted-foreground">
          <span>{project.period}</span>
          <span aria-hidden="true">·</span>
          <span>{project.role}</span>
          <span aria-hidden="true">·</span>
          <span className="text-accent">{project.status}</span>
        </div>

        <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          {project.title}
        </h1>

        <p className="max-w-prose text-base leading-relaxed text-muted-foreground sm:text-lg">
          {project.tagline}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-sm">
          {project.links.live && (
            <a
              href={project.links.live}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              <span>{t("projects.liveSite")}</span>
              <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
            </a>
          )}
          {project.links.github && (
            <a
              href={project.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-muted-foreground transition-colors hover:text-foreground"
            >
              <span>{t("projects.source")}</span>
              <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2">
          {project.stack.map((tech) => (
            <Tag key={tech}>{tech}</Tag>
          ))}
        </div>
      </header>

      {project.previewImage && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-sm">
          <img
            src={project.previewImage}
            alt={project.title}
            width={1200}
            height={675}
            className="aspect-[16/9] w-full rounded-xl object-cover object-top"
          />
        </div>
      )}

      {caseStudy?.metrics && caseStudy.metrics.length > 0 && (
        <DetailMetricsBar metrics={caseStudy.metrics} className="mt-8" />
      )}

      <Divider className="my-10" />

      {caseStudy && (
        <div className="max-w-prose space-y-10 text-[15px] leading-[1.7] text-foreground/90">
          <section className="space-y-2.5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {t("projects.context")}
            </h2>
            <p>{caseStudy.context}</p>
          </section>

          <section className="space-y-2.5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {t("projects.problem")}
            </h2>
            <p>{caseStudy.problem}</p>
          </section>

          <section className="space-y-6">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {t("projects.approach")}
            </h2>
            {caseStudy.approach.map((section) => (
              <div key={section.heading} className="space-y-2.5">
                <h3 className="text-base font-medium text-foreground">{section.heading}</h3>
                {section.body.map((paragraph, index) => (
                  <p key={index} className="text-foreground/85">
                    {paragraph}
                  </p>
                ))}
                {section.bullets && (
                  <ul className="list-disc space-y-1.5 pl-5 text-foreground/85 marker:text-muted-foreground">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>

          <section className="space-y-2.5">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {t("projects.outcome")}
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-foreground/85 marker:text-accent">
              {caseStudy.outcomes.map((outcome) => (
                <li key={outcome}>{outcome}</li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </article>
  );
}

