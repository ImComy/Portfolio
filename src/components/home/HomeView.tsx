"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HeroSky } from "@/components/sky/HeroSky";
import { Divider } from "@/components/ui/Divider";
import { ProjectRow } from "@/features/projects/ProjectRow";
import { useI18n } from "@/components/layout/LocaleProvider";
import { profile } from "@/data/profile";
import { getFeaturedProjects } from "@/data/projects";
import { stackGroups } from "@/data/stack";

export function HomeView(): React.ReactElement {
  const { t } = useI18n();
  const featuredProjects = getFeaturedProjects();

  return (
    <>
      <HeroSky>
        <div className="max-w-md space-y-3.5 text-scrim-foreground">
          <p className="font-mono text-xs tracking-wide text-scrim-foreground/85">
            {profile.location} · {profile.handle}
          </p>
          <h1
            className="font-serif text-[clamp(2.25rem,4.8vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.025em] text-scrim-foreground"
            style={{ textShadow: "0 2px 12px hsl(var(--scrim) / 0.35)" }}
          >
            {profile.shortName}
          </h1>
          <p
            className="text-sm leading-relaxed text-scrim-foreground/95 sm:text-[15px]"
            style={{ textShadow: "0 1px 8px hsl(var(--scrim) / 0.35)" }}
          >
            {t("hero.roleLine")}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 rounded-ui bg-scrim-foreground px-3.5 py-1.5 text-xs font-medium text-scrim transition-opacity hover:opacity-90 sm:text-sm"
            >
              <span>{t("hero.selectedWork")}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <a
              href={profile.cvPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-ui border border-scrim-foreground/30 bg-scrim/25 px-3.5 py-1.5 text-xs font-medium text-scrim-foreground backdrop-blur-[2px] transition-colors hover:bg-scrim/35 sm:text-sm"
            >
              <span>{t("hero.resume")}</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-80 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>
      </HeroSky>

      <div className="mx-auto max-w-editorial px-5 pt-10 sm:px-8 sm:pt-14 lg:px-10">
        <section aria-labelledby="about-heading" className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-8">
          <h2
            id="about-heading"
            className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground md:col-span-3 md:pt-1"
          >
            {t("home.aboutHeading")}
          </h2>
          <div className="space-y-3 md:col-span-9">
            <p className="max-w-prose text-base leading-[1.7] text-foreground/90">
              {t("home.bio")}
            </p>
            <p className="font-mono text-xs text-muted-foreground">{t("home.education")}</p>
          </div>
        </section>

        <Divider className="my-12 sm:my-14" />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <section aria-labelledby="experience-heading" className="lg:col-span-7">
            <h2
              id="experience-heading"
              className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
            >
              {t("home.experienceHeading")}
            </h2>
            <div className="divide-y divide-border border-y border-border">
              {profile.experience.map((item) => (
                <div
                  key={item.company}
                  className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-baseline sm:gap-6"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <h3 className="text-base font-semibold tracking-tight text-foreground">
                        {item.company}
                      </h3>
                      <span className="text-sm text-muted-foreground">{item.role}</span>
                    </div>
                    <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                      {item.summary}
                    </p>
                    {item.highlight && (
                      <p className="font-mono text-[11px] text-accent">{item.highlight}</p>
                    )}
                  </div>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                    {item.period}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="stack-heading" className="lg:col-span-5">
            <h2
              id="stack-heading"
              className="mb-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
            >
              {t("home.stackHeading")}
            </h2>
            <dl className="divide-y divide-border border-y border-border">
              {stackGroups.map((group) => (
                <div
                  key={group.label}
                  className="grid grid-cols-1 gap-1 py-3.5 sm:grid-cols-3 sm:gap-4"
                >
                  <dt className="font-mono text-[11px] text-muted-foreground sm:pt-0.5">
                    {group.label}
                  </dt>
                  <dd className="text-sm leading-relaxed text-foreground/90 sm:col-span-2">
                    {group.items.join(" · ")}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <Divider className="my-12 sm:my-14" />

        <section aria-labelledby="projects-heading">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {t("home.workEyebrow")}
              </p>
              <h2
                id="projects-heading"
                className="font-serif text-2xl font-medium tracking-tight text-foreground sm:text-3xl"
              >
                {t("home.selectedProjectsHeading")}
              </h2>
            </div>

            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
            >
              <span>{t("home.allProjects")}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </div>

          <div className="border-t border-border">
            {featuredProjects.map((project) => (
              <ProjectRow key={project.slug} project={project} />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

