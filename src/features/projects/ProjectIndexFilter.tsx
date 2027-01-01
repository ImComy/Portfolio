"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { type Project, type ProjectCategory } from "@/types/project";
import { ProjectRow } from "@/features/projects/ProjectRow";
import {
  SortToggle,
  parseRecencyScore,
  type SortMode,
} from "@/components/ui/SortToggle";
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
  const [sort, setSort] = useState<SortMode>("top");
  const prefersReducedMotion = useReducedMotion();

  const filtered = useMemo(() => {
    const base =
      active === "All"
        ? projects
        : projects.filter((p) => p.categories.includes(active));
    if (sort === "top") return base;
    return [...base].sort(
      (a, b) => parseRecencyScore(b.period) - parseRecencyScore(a.period)
    );
  }, [active, projects, sort]);

  const caseStudies = filtered.filter((p) => p.kind === "case-study");
  const archive = filtered.filter((p) => p.kind === "archive");

  return (
    <div className="space-y-10">
      {/* Segmented Hairline Filter Bar + Top/Newer Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label={t("projects.filterLabel")}
          className="flex max-w-full gap-1 overflow-x-auto rounded-xl border border-border bg-surface/65 p-1.5 sm:inline-flex"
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
                  "relative shrink-0 rounded-lg px-3 py-1.5 font-mono text-xs transition-colors",
                  isSelected
                    ? "font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="projects-filter-pill"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 480, damping: 36 }
                    }
                    className="absolute inset-0 rounded-lg bg-surface-elevated shadow-sm ring-1 ring-border"
                  />
                )}
                <span className="relative z-10">{t(`projects.filters.${filter}`)}</span>
              </button>
            );
          })}
        </div>

        <SortToggle value={sort} onChange={setSort} layoutId="projects-sort-pill" />
      </div>

      {/* Case Studies */}
      {caseStudies.length > 0 && (
        <section aria-labelledby="case-studies-heading" className="space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="case-studies-heading"
              className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
            >
              {t("projects.caseStudies")}
            </h2>
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
              {String(caseStudies.length).padStart(2, "0")}
            </span>
          </div>

          <div className="columns-1 gap-4 space-y-4 md:columns-2">
            {caseStudies.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </div>
        </section>
      )}

      {/* Archive */}
      {archive.length > 0 && (
        <section aria-labelledby="archive-heading" className="space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2
              id="archive-heading"
              className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
            >
              {t("projects.archive")}
            </h2>
            <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
              {String(archive.length).padStart(2, "0")}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {archive.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </div>
        </section>
      )}

      {filtered.length === 0 && (
        <p className="py-12 text-center font-mono text-xs text-muted-foreground">
          {t("projects.emptyFilter")}
        </p>
      )}
    </div>
  );
}
