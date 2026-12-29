"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { PartnershipsSection } from "@/components/home/PartnershipsSection";
import { ProjectRow } from "@/features/projects/ProjectRow";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { getFeaturedProjects } from "@/data/projects";
import { cn } from "@/lib/cn";

type ShowcaseTab = "partnerships" | "projects";

/**
 * Unified Home Work Showcase:
 * Combines Selected Partnerships and Selected Personal Projects into one
 * section with a clean editorial tab switcher and direct links to each index page.
 */
export function WorkShowcaseSection(): React.ReactElement {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("partnerships");
  const featuredProjects = getFeaturedProjects();

  const isPartnerships = activeTab === "partnerships";

  return (
    <section id="work-heading" aria-labelledby="work-section-title">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {t("home.workEyebrow")}
          </p>
          <h2
            id="work-section-title"
            className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl"
          >
            {isPartnerships
              ? t("home.selectedPartnershipsHeading")
              : t("home.selectedProjectsHeading")}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Editorial Tab Switcher */}
          <div
            role="tablist"
            aria-label={t("home.workEyebrow")}
            className="inline-flex items-center rounded-lg border border-border bg-surface/70 p-1"
          >
            {(["partnerships", "projects"] as const).map((tab) => {
              const selected = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "relative rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors",
                    selected
                      ? "text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {selected && (
                    <motion.span
                      layoutId={prefersReducedMotion ? undefined : "work-tab-pill"}
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      aria-hidden="true"
                      className="absolute inset-0 rounded-md border border-border/80 bg-surface-elevated shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{t(`home.tabs.${tab}`)}</span>
                </button>
              );
            })}
          </div>

          <Link
            href={isPartnerships ? "/partnerships" : "/projects"}
            className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
          >
            <span>
              {isPartnerships
                ? t("home.allPartnerships")
                : t("home.allProjects")}
            </span>
            <ArrowRight
              className="h-3.5 w-3.5 rtl:-scale-x-100"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {isPartnerships ? (
          <motion.div
            key="partnerships"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
          >
            <PartnershipsSection showHeading={false} />
          </motion.div>
        ) : (
          <motion.div
            key="projects"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="border-t border-border"
          >
            {featuredProjects.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
