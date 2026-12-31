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

type ShowcaseTab = "projects" | "partnerships" | "certifications";

interface TrackSpec {
  id: ShowcaseTab;
  tone: "warm" | "accent";
  href: string;
  allKey: string;
  headingKey: string;
  logos: string[];
}

const TRACKS: TrackSpec[] = [
  {
    id: "partnerships",
    tone: "warm",
    href: "/partnerships",
    allKey: "home.allPartnerships",
    headingKey: "home.selectedPartnershipsHeading",
    logos: ["/partnerships/modaresy-logo.svg", "/partnerships/mot7km-logo.png"],
  },
  {
    id: "projects",
    tone: "accent",
    href: "/projects",
    allKey: "home.allProjects",
    headingKey: "home.selectedProjectsHeading",
    logos: ["/projects/logos/studysync.png", "/projects/logos/subany.png"],
  },
  {
    id: "certifications",
    tone: "warm",
    href: "/certifications",
    allKey: "home.allCertifications",
    headingKey: "home.selectedCertificationsHeading",
    logos: ["/certificates/logos/mahara-tech.svg"],
  },
];

/**
 * Unified Home Work Showcase:
 * - Defaults to Personal Projects open so real work is immediately visible.
 * - Prominent 3-column logo-backed tab bar above the showcase so all 3 tracks
 *   (Personal Projects, Partnerships, Certifications) are impossible to miss.
 * - Clean full-width bottom action bar linking to the active track's full index page.
 */
export function WorkShowcaseSection(): React.ReactElement {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("projects");

  const featuredProjects = getFeaturedProjects();
  const featuredCertifications = getFeaturedCertifications();
  const activeTrack = TRACKS.find((tr) => tr.id === activeTab) ?? TRACKS[1];

  return (
    <section id="work-heading" aria-labelledby="work-section-title">
      {/* Section Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {t("home.workEyebrow")}
          </p>
          <h2
            id="work-section-title"
            className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl"
          >
            {t(activeTrack.headingKey)}
          </h2>
        </div>

        <Link
          href={activeTrack.href}
          className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-surface-elevated/90 px-4 py-1.5 font-mono text-xs font-medium text-foreground shadow-sm transition-all duration-200 hover:border-accent/50 hover:text-accent"
        >
          <span>{t(activeTrack.allKey)}</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
            strokeWidth={1.85}
            aria-hidden="true"
          />
        </Link>
      </div>

      {/* Unified Segmented Logo-Backed Tab Bar */}
      <div
        role="tablist"
        aria-label={t("home.workEyebrow")}
        className="mb-6 grid grid-cols-1 gap-1.5 rounded-xl border border-border bg-surface/65 p-1.5 md:grid-cols-3"
      >
        {TRACKS.map((track) => {
          const isSelected = activeTab === track.id;
          const isWarm = track.tone === "warm";
          const orderClass =
            track.id === "projects"
              ? "order-1 md:order-2"
              : track.id === "partnerships"
                ? "order-2 md:order-1"
                : "order-3 md:order-3";

          return (
            <button
              key={track.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(track.id)}
              className={cn(
                "group relative flex items-center justify-between gap-3 rounded-lg px-4 py-2.5 text-left transition-all duration-200 rtl:text-right",
                orderClass,
                isSelected
                  ? "bg-surface-elevated shadow-sm ring-1 ring-border"
                  : "hover:bg-surface-elevated/45"
              )}
            >
              {/* Active bottom indicator */}
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-x-4 bottom-0 h-[2px] origin-center rounded-full transition-transform duration-200",
                  isWarm ? "bg-warm" : "bg-accent",
                  isSelected ? "scale-x-100" : "scale-x-0"
                )}
              />

              <div className="min-w-0 space-y-0.5">
                <p
                  className={cn(
                    "font-mono text-[10px] uppercase tracking-wider transition-colors",
                    isSelected
                      ? isWarm
                        ? "text-warm"
                        : "text-accent"
                      : "text-muted-foreground"
                  )}
                >
                  {t(`home.workDirectory.cards.${track.id}.meta`)}
                </p>
                <p
                  className={cn(
                    "truncate font-serif text-base font-medium tracking-tight transition-colors sm:text-lg",
                    isSelected
                      ? "text-foreground"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  {t(`home.tabs.${track.id}`)}
                </p>
              </div>

              {/* Mini overlapping logos inside each tab */}
              <div
                className={cn(
                  "flex shrink-0 -space-x-2 transition-opacity rtl:space-x-reverse",
                  isSelected ? "opacity-100" : "opacity-70 group-hover:opacity-100"
                )}
              >
                {track.logos.map((src) => (
                  <span
                    key={src}
                    className="inline-flex h-7 w-7 items-center justify-center overflow-hidden rounded-md border border-border bg-surface-elevated p-1 shadow-sm"
                  >
                    <img
                      src={src}
                      alt=""
                      aria-hidden="true"
                      width={20}
                      height={20}
                      className="h-full w-full object-contain"
                    />
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      <AnimatePresence mode="wait" initial={false}>
        {activeTab === "projects" && (
          <motion.div
            key="projects"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="grid grid-cols-1 gap-5 lg:grid-cols-12"
          >
            {featuredProjects[0] && (
              <Link
                href={`/projects/${featuredProjects[0].slug}`}
                className="group relative flex flex-col justify-between gap-5 rounded-xl border border-border bg-surface/45 p-5 transition-all duration-200 hover:border-foreground/25 hover:bg-surface-elevated/85 hover:shadow-sm lg:col-span-7"
              >
                <div>
                  <div className="relative h-44 w-full overflow-hidden rounded-lg border border-border/70 bg-surface sm:h-52 2xl:h-60">
                    <img
                      src="/projects/studysync-preview.jpg"
                      alt={featuredProjects[0].title}
                      width={960}
                      height={540}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>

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
        )}

        {activeTab === "partnerships" && (
          <motion.div
            key="partnerships"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
          >
            <PartnershipsSection showHeading={false} />
          </motion.div>
        )}

        {activeTab === "certifications" && (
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
