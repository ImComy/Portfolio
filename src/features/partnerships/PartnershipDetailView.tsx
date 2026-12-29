"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { Divider } from "@/components/ui/Divider";
import { Tag } from "@/components/ui/Tag";
import { type ExperienceEntry } from "@/data/profile";

export interface PartnershipDetailViewProps {
  partnership: ExperienceEntry;
}

export function PartnershipDetailView({
  partnership,
}: PartnershipDetailViewProps): React.ReactElement {
  const { t } = useI18n();
  const baseKey = `partnerships.items.${partnership.slug}`;
  const bulletKeys =
    partnership.slug === "modaresy" ? ["b1", "b2", "b3", "b4"] : ["b1", "b2", "b3"];

  return (
    <article className="mx-auto max-w-editorial px-5 pb-16 pt-24 sm:px-8 sm:pt-28 lg:px-10">
      <Link
        href="/partnerships"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft
          className="h-3.5 w-3.5 rtl:-scale-x-100"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>{t("partnerships.allBack")}</span>
      </Link>

      <header className="mt-8 space-y-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tabular-nums text-muted-foreground">
          <span className="uppercase tracking-wider">{t("partnerships.eyebrow")}</span>
          <span aria-hidden="true">·</span>
          <span>{t(`${baseKey}.period`)}</span>
          <span aria-hidden="true">·</span>
          <span>{t(`${baseKey}.role`)}</span>
        </div>

        <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          {t(`${baseKey}.company`)}
        </h1>

        <p className="max-w-prose text-base leading-relaxed text-muted-foreground sm:text-lg">
          {t(`${baseKey}.summary`)}
        </p>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-sm">
          {partnership.liveUrl && (
            <a
              href={partnership.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
            >
              <span>{t("partnerships.liveStore")}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 rtl:-scale-x-100"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
          )}
          {partnership.caseStudySlug && (
            <Link
              href={`/projects/${partnership.caseStudySlug}`}
              className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
            >
              <span>{t("partnerships.caseStudyLink")}</span>
              <ArrowRight
                className="h-3.5 w-3.5 rtl:-scale-x-100"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2">
          {partnership.stack.map((tech) => (
            <Tag key={tech}>{tech}</Tag>
          ))}
        </div>
      </header>

      <Divider className="my-10" />

      <div className="max-w-prose space-y-10 text-[15px] leading-[1.75] text-foreground/90">
        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {t("partnerships.contributionsHeading")}
          </h2>
          <ul className="space-y-3 border-l border-border pl-4 rtl:border-l-0 rtl:border-r rtl:pl-0 rtl:pr-4">
            {bulletKeys.map((bKey) => (
              <li key={bKey} className="leading-relaxed">
                {t(`${baseKey}.${bKey}`)}
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3 rounded-xl border border-border bg-surface/65 p-5">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-warm">
            <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} aria-hidden="true" />
            <h2>{t("partnerships.impactHeading")}</h2>
          </div>
          <p className="text-sm leading-relaxed text-foreground">
            {t(`${baseKey}.outcome`)}
          </p>
        </section>
      </div>
    </article>
  );
}
