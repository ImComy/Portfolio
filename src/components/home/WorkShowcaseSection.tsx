"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PartnershipsSection } from "@/components/home/PartnershipsSection";
import { CertificationsGrid } from "@/features/certifications/CertificationsGrid";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { getFeaturedProjects } from "@/data/projects";
import { getFeaturedCertifications } from "@/data/certifications";
import { cn } from "@/lib/cn";

type ShowcaseTab = "partnerships" | "projects" | "certifications";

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
  const featuredCertifications = getFeaturedCertifications();

  const isPartnerships = activeTab === "partnerships";
  const isProjects = activeTab === "projects";

  const headingKey = isPartnerships
    ? "home.selectedPartnershipsHeading"
    : isProjects
      ? "home.selectedProjectsHeading"
      : "home.selectedCertificationsHeading";

  const viewAllHref = isPartnerships
    ? "/partnerships"
    : isProjects
      ? "/projects"
      : "/certifications";

  const viewAllKey = isPartnerships
    ? "home.allPartnerships"
    : isProjects
      ? "home.allProjects"
      : "home.allCertifications";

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
            {t(headingKey)}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* Editorial Tab Switcher */}
          <div
            role="tablist"
            aria-label={t("home.workEyebrow")}
            className="inline-flex items-center rounded-lg border border-border bg-surface/70 p-1"
          >
            {(["partnerships", "projects", "certifications"] as const).map((tab) => {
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
            href={viewAllHref}
            className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
          >
            <span>{t(viewAllKey)}</span>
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
        ) : isProjects ? (
          <motion.div
            key="projects"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="grid grid-cols-1 gap-5 lg:grid-cols-12"
          >
            {/* Flagship project (StudySync) */}
            {featuredProjects[0] && (
              <Link
                href={`/projects/${featuredProjects[0].slug}`}
                className="group relative flex flex-col justify-between gap-5 rounded-xl border border-border bg-surface/45 p-5 transition-all duration-200 hover:border-foreground/25 hover:bg-surface-elevated/85 hover:shadow-sm lg:col-span-7"
              >
                <div>
                  {/* StudySync preview banner */}
                  <div className="relative h-48 w-full overflow-hidden rounded-lg border border-border/70 bg-surface sm:h-52">
                    <img
                      src="/projects/studysync-preview.jpg"
                      alt={featuredProjects[0].title}
                      width={960}
                      height={540}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>

                  {/* Overlapping StudySync logo badge */}
                  <div className="relative z-10 -mt-7 mb-2.5 ms-3 inline-flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-elevated p-1.5 shadow-md ring-2 ring-background/70">
                    {featuredProjects[0].logo && (
                      <img
                        src={featuredProjects[0].logo}
                        alt=""
                        aria-hidden="true"
                        width={40}
                        height={40}
                        className="h-full w-full object-contain"
                      />
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-0.5">
                        <p className="font-mono text-[11px] text-accent">
                          {featuredProjects[0].status}
                        </p>
                        <h3 className="font-serif text-2xl font-medium tracking-tight text-foreground transition-colors group-hover:text-accent">
                          {featuredProjects[0].title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1.5 font-mono text-xs tabular-nums text-muted-foreground">
                        <span>{featuredProjects[0].period}</span>
                        <ArrowUpRight
                          className="h-4 w-4 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                      {featuredProjects[0].tagline}
                    </p>
                  </div>
                </div>

                <p className="border-t border-border/60 pt-3.5 font-mono text-xs text-muted-foreground/85">
                  {featuredProjects[0].stack.join(" · ")}
                </p>
              </Link>
            )}

            {/* Secondary featured projects stacked on the right */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-5">
              {featuredProjects.slice(1).map((project) => (
                <Link
                  key={project.slug}
                  href={`/projects/${project.slug}`}
                  className="group flex flex-1 flex-col justify-between gap-4 rounded-xl border border-border bg-surface/45 p-5 transition-all duration-200 hover:border-foreground/25 hover:bg-surface-elevated/85 hover:shadow-sm"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated p-2 shadow-sm">
                          {project.logo && (
                            <img
                              src={project.logo}
                              alt=""
                              aria-hidden="true"
                              width={28}
                              height={28}
                              className="h-full w-full object-contain"
                            />
                          )}
                        </div>
                        <div>
                          <p className="font-mono text-[11px] text-accent">
                            {project.status}
                          </p>
                          <h3 className="font-serif text-xl font-medium tracking-tight text-foreground transition-colors group-hover:text-accent">
                            {project.title}
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 font-mono text-[11px] tabular-nums text-muted-foreground">
                        <span>{project.period}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {project.tagline}
                    </p>
                  </div>

                  <p className="border-t border-border/60 pt-3 font-mono text-[11px] text-muted-foreground/85">
                    {project.stack.slice(0, 4).join(" · ")}
                  </p>
                </Link>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="certifications"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
          >
            <CertificationsGrid items={featuredCertifications} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
