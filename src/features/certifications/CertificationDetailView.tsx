"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, FileText } from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { Divider } from "@/components/ui/Divider";
import { DetailMetricsBar } from "@/components/ui/DetailMetricsBar";
import { Tag } from "@/components/ui/Tag";
import { type CertificationEntry } from "@/data/certifications";

export interface CertificationDetailViewProps {
  certification: CertificationEntry;
}

export function CertificationDetailView({
  certification,
}: CertificationDetailViewProps): React.ReactElement {
  const { t } = useI18n();

  return (
    <article className="mx-auto max-w-editorial px-5 pb-16 pt-24 sm:px-8 sm:pt-28 lg:px-10">
      <Link
        href="/certifications"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft
          className="h-3.5 w-3.5 rtl:-scale-x-100"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>{t("certifications.allBack")}</span>
      </Link>

      <header className="mt-8 space-y-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-elevated p-2 shadow-sm">
            <img
              src={certification.institutionLogo}
              alt={certification.issuer}
              width={40}
              height={40}
              className="h-full w-full object-contain"
            />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs tabular-nums text-muted-foreground">
              <span className="font-medium text-accent">{certification.issuer}</span>
              <span aria-hidden="true">·</span>
              <span>{certification.date}</span>
              <span aria-hidden="true">·</span>
              <span>{certification.duration}</span>
            </div>
            <Tag>{certification.category}</Tag>
          </div>
        </div>

        <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          {certification.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          {certification.pdfPath && (
            <a
              href={certification.pdfPath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-2 rounded-ui bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              <FileText className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{t("certifications.openPdf")}</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 opacity-80 rtl:-scale-x-100"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </a>
          )}

          {certification.credentialId && (
            <span className="font-mono text-xs text-muted-foreground">
              {t("certifications.credentialId")}: {certification.credentialId}
            </span>
          )}
        </div>
      </header>

      {certification.previewImage && (
        <div className="mt-8 overflow-hidden rounded-xl border border-border bg-surface p-2 sm:p-3">
          <img
            src={certification.previewImage}
            alt={certification.title}
            width={1200}
            height={848}
            className="w-full rounded-lg border border-border/60 object-contain"
          />
        </div>
      )}

      <DetailMetricsBar
        metrics={[
          { label: t("certifications.metrics.issuer"), value: certification.issuer },
          { label: t("certifications.metrics.duration"), value: certification.duration },
          {
            label: t("certifications.metrics.category"),
            value: certification.category,
            tone: "warm",
          },
        ]}
        className="mt-6"
      />

      <Divider className="my-10" />

      <div className="max-w-prose space-y-10 text-[15px] leading-[1.75] text-foreground/90">
        <section className="space-y-2.5">
          <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {t("certifications.storyHeading")}
          </h2>
          <p>{certification.story}</p>
        </section>

        <section className="space-y-3">
          <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            {t("certifications.learnedHeading")}
          </h2>
          <ul className="space-y-3">
            {certification.learned.map((point) => (
              <li key={point} className="flex items-start gap-2.5">
                <Check
                  className="mt-1 h-4 w-4 shrink-0 text-accent"
                  strokeWidth={2}
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}
