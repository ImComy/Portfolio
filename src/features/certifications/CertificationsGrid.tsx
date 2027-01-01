"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Award } from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { type CertificationEntry } from "@/data/certifications";
import { Tag } from "@/components/ui/Tag";

export interface CertificationsGridProps {
  items: CertificationEntry[];
}

function CompactCertCard({
  cert,
}: {
  cert: CertificationEntry;
}): React.ReactElement {
  const { t } = useI18n();

  return (
    <Link
      href={`/certifications/${cert.id}`}
      className="group flex flex-1 flex-col justify-between gap-3 rounded-xl border border-border bg-surface/45 p-4 transition-all duration-200 hover:border-foreground/25 hover:bg-surface-elevated/85 hover:shadow-sm"
    >
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated p-1.5 shadow-sm">
              <img
                src={cert.institutionLogo}
                alt=""
                aria-hidden="true"
                width={28}
                height={28}
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <p className="font-mono text-[11px] text-accent">{cert.issuer}</p>
              <h3 className="font-serif text-lg font-medium leading-snug tracking-tight text-foreground transition-colors group-hover:text-accent">
                {cert.title}
              </h3>
            </div>
          </div>

          <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
            {cert.date}
          </span>
        </div>

        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
          {cert.story}
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-2.5">
        <div className="flex items-center gap-2">
          <Tag>{cert.category}</Tag>
          <span className="font-mono text-[11px] text-muted-foreground">
            {cert.duration}
          </span>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] font-medium text-muted-foreground transition-colors group-hover:text-accent">
          <span>{t("certifications.viewDetails")}</span>
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}

/**
 * Editorial Certifications Grid:
 * Asymmetric flagship + stacked layout (mirroring Personal Projects):
 * - First certification (`MERN Stack Developer`) takes the large left card with its
 *   rendered PNG certificate preview and overlapping institution logo.
 * - Up to 3 secondary certifications stack compactly on the right.
 * - Any remaining items (on `/certifications`) flow in a clean 2-column grid below.
 */
export function CertificationsGrid({
  items,
}: CertificationsGridProps): React.ReactElement {
  const { t } = useI18n();
  const flagship = items[0];
  const sideItems = items.slice(1, 3);
  const restItems = items.slice(3);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Flagship certification card */}
        {flagship && (
          <Link
            href={`/certifications/${flagship.id}`}
            className="group flex flex-col justify-between gap-5 rounded-xl border border-border bg-surface/45 p-5 transition-all duration-200 hover:border-foreground/25 hover:bg-surface-elevated/85 hover:shadow-sm lg:col-span-7"
          >
            <div>
              <div className="relative h-44 w-full overflow-hidden rounded-lg border border-border/70 bg-surface sm:h-56 2xl:h-60">
                {flagship.previewImage ? (
                  <img
                    src={flagship.previewImage}
                    alt={flagship.title}
                    width={1200}
                    height={848}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-accent/10 via-surface to-warm/10 p-6 text-center">
                    <Award
                      className="h-7 w-7 text-accent/80"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                    <span className="font-mono text-xs text-muted-foreground">
                      {flagship.duration} · {flagship.issuer}
                    </span>
                  </div>
                )}
              </div>

              <div className="relative z-10 -mt-7 mb-2.5 ms-3 inline-flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-elevated p-1.5 shadow-md ring-2 ring-background/70">
                <img
                  src={flagship.institutionLogo}
                  alt=""
                  aria-hidden="true"
                  width={40}
                  height={40}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-0.5">
                    <p className="font-mono text-[11px] text-accent">
                      {flagship.issuer}
                    </p>
                    <h3 className="font-serif text-2xl font-medium tracking-tight text-foreground transition-colors group-hover:text-accent">
                      {flagship.title}
                    </h3>
                  </div>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                    {flagship.date}
                  </span>
                </div>

                <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                  {flagship.story}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-3.5">
              <div className="flex items-center gap-2">
                <Tag>{flagship.category}</Tag>
                <span className="font-mono text-xs text-muted-foreground">
                  {flagship.duration}
                </span>
              </div>

              <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-medium text-muted-foreground transition-colors group-hover:text-accent">
                <span>{t("certifications.viewDetails")}</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
            </div>
          </Link>
        )}

        {/* Secondary stacked certification cards */}
        {sideItems.length > 0 && (
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            {sideItems.map((cert) => (
              <CompactCertCard key={cert.id} cert={cert} />
            ))}
          </div>
        )}
      </div>

      {/* Remaining certifications on /certifications (dynamic masonry packing) */}
      {restItems.length > 0 && (
        <div className="columns-1 gap-4 space-y-4 md:columns-2">
          {restItems.map((cert) => (
            <div key={cert.id} className="break-inside-avoid">
              <CompactCertCard cert={cert} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
