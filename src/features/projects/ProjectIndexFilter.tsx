"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { type Project, type ProjectCategory } from "@/types/project";
import { ProjectRow } from "@/features/projects/ProjectRow";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useI18n } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

type FilterValue = "All" | ProjectCategory;

const FILTERS: FilterValue[] = ["All", "Full-Stack", "Frontend", "Tooling", "PWA", "Backend"];

export interface ProjectIndexFilterProps {
  projects: Project[];
}

export function ProjectIndexFilter({ projects }: ProjectIndexFilterProps): React.ReactElement {
  const { t } = useI18n();
  const [active, setActive] = useState<FilterValue>("All");
  const prefersReducedMotion = useReducedMotion();

  const filtered = useMemo(() => {
    if (active === "All") return projects;
    return projects.filter((p) => p.categories.includes(active));
  }, [active, projects]);

  const caseStudies = filtered.filter((p) => p.kind === "case-study");
  const archive = filtered.filter((p) => p.kind === "archive");

  return (
    <div>
      {/* Minimal underline filter tabs */}
      <div
        role="tablist"
        aria-label={t("projects.filterLabel")}
        className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-border pb-3"
      >
        {FILTERS.map((filter) => {
          const isSelected = active === filter;
          return (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActive(filter)}
              className={cn(
                "relative pb-1 text-sm transition-colors",
                isSelected
                  ? "font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <span>{t(`projects.filters.${filter}`)}</span>
              {isSelected && (
                <motion.span
                  layoutId="projects-filter-indicator"
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 500, damping: 38 }
                  }
                  className="absolute inset-x-0 -bottom-[13px] h-[2px] bg-accent"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Case Studies */}
      {caseStudies.length > 0 && (
        <section aria-labelledby="case-studies-heading" className="mt-8">
          <h2
            id="case-studies-heading"
            className="mb-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
          >
            {t("projects.caseStudies")} ({caseStudies.length})
          </h2>
          <div className="border-t border-border">
            {caseStudies.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </div>
        </section>
      )}

      {/* Archive */}
      {archive.length > 0 && (
        <section aria-labelledby="archive-heading" className="mt-12">
          <h2
            id="archive-heading"
            className="mb-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground"
          >
            {t("projects.archive")} ({archive.length})
          </h2>
          <div className="border-t border-border">
            {archive.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </div>
        </section>
      )}

      {filtered.length === 0 && (
        <p className="py-12 text-sm text-muted-foreground">{t("projects.emptyFilter")}</p>
      )}
    </div>
  );
}

