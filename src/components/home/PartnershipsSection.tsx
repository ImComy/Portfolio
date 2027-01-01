"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Trophy } from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { parseRecencyScore, type SortMode } from "@/components/ui/SortToggle";
import { profile } from "@/data/profile";
import { cn } from "@/lib/cn";

/**
 * Partnerships section:
 * Full-width 2-column editorial cards featuring real product mockups
 * (`/partnerships/modaresy-preview.png` & `/partnerships/mot7km-preview.png`)
 * as header visuals, paired with concise role summaries and links to `/partnerships/[slug]`.
 */
export interface PartnershipsSectionProps {
  showHeading?: boolean;
  sort?: SortMode;
}

export function PartnershipsSection({
  showHeading = true,
  sort = "top",
}: PartnershipsSectionProps): React.ReactElement {
  const { t } = useI18n();
  const items =
    sort === "top"
      ? profile.experience
      : [...profile.experience].sort(
          (a, b) => parseRecencyScore(b.period) - parseRecencyScore(a.period)
        );

  return (
    <section aria-labelledby={showHeading ? "experience-heading" : undefined}>
      {showHeading && (
        <h2
          id="experience-heading"
          className="mb-5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
        >
          {t("home.experienceHeading")}
        </h2>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {items.map((item, idx) => {
          const isWarm = idx === 0;
          const isModaresy = item.slug === "modaresy";
          const baseKey = `partnerships.items.${item.slug}`;
          const imageSrc = isModaresy
            ? "/partnerships/modaresy-preview.png"
            : "/partnerships/mot7km-preview.png";
          const logoSrc = isModaresy
            ? "/partnerships/modaresy-logo.svg"
            : "/partnerships/mot7km-logo.png";

          return (
            <Link
              key={item.slug}
              href={`/partnerships/${item.slug}`}
              className="group flex flex-col justify-between gap-5 rounded-xl border border-border bg-surface/45 p-5 transition-all duration-200 hover:border-foreground/25 hover:bg-surface-elevated/85 hover:shadow-sm"
            >
              <div>
                {/* Real product mockup header */}
                <div className="relative h-44 w-full overflow-hidden rounded-lg border border-border/70 bg-surface sm:h-52 2xl:h-60">
                  {/* Soft atmospheric spotlight behind the mockup */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-70 transition-opacity duration-300 group-hover:opacity-100"
                    style={{
                      background: isWarm
                        ? "radial-gradient(circle at 50% 45%, hsl(var(--warm) / 0.16), transparent 72%)"
                        : "radial-gradient(circle at 50% 45%, hsl(var(--accent) / 0.16), transparent 72%)",
                    }}
                  />

                  <img
                    src={imageSrc}
                    alt={t(`${baseKey}.company`)}
                    width={800}
                    height={520}
                    loading="lazy"
                    className={cn(
                      "relative h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.04]",
                      isModaresy ? "object-contain p-3" : "object-cover object-center"
                    )}
                  />
                </div>

                {/* Overlapping company logo badge */}
                <div className="relative z-10 -mt-7 mb-2.5 ms-3 inline-flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-border bg-surface-elevated p-1.5 shadow-md ring-2 ring-background/70">
                  <img
                    src={logoSrc}
                    alt=""
                    aria-hidden="true"
                    width={48}
                    height={48}
                    className="h-full w-full object-contain"
                  />
                </div>

                {/* Company, role, period, and brief summary */}
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-0.5">
                      <h3 className="font-serif text-2xl font-medium tracking-tight text-foreground transition-colors group-hover:text-accent">
                        {t(`${baseKey}.company`)}
                      </h3>
                      <p className="text-sm font-medium text-foreground/80">
                        {t(`${baseKey}.role`)}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                      {t(`${baseKey}.period`)}
                    </span>
                  </div>

                  <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
                    {t(`${baseKey}.summary`)}
                  </p>
                </div>
              </div>

              {/* Clean mono stack + quiet editorial footer */}
              <div className="space-y-3 pt-1">
                <p className="font-mono text-xs text-muted-foreground/85">
                  {item.stack.join(" · ")}
                </p>

                <div className="flex items-center justify-between gap-3 border-t border-border/60 pt-3.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/80">
                    {isModaresy ? (
                      <Trophy
                        className="h-3.5 w-3.5 shrink-0 text-accent"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    ) : (
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0 text-accent rtl:-scale-x-100"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    )}
                    <span>{t(`${baseKey}.highlight`)}</span>
                  </span>

                  <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-medium text-muted-foreground transition-colors group-hover:text-accent">
                    <span>{t("partnerships.viewDetails")}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
