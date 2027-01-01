"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowDownUp } from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

export type SortMode = "top" | "newer";

const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

/**
 * Parses human period/date strings ("Ongoing", "May 2024 – Present",
 * "Sep – Oct 2026", "Oct 2026", "2024") into a comparable numeric score.
 */
export function parseRecencyScore(dateStr: string): number {
  const lower = dateStr.toLowerCase();
  if (lower.includes("ongoing") || lower.includes("present")) {
    return Number.MAX_SAFE_INTEGER;
  }

  const years = dateStr.match(/\b(20\d{2})\b/g);
  const year = years ? Number(years[years.length - 1]) : 0;

  const monthMatches = lower.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/g);
  const month = monthMatches ? (MONTHS[monthMatches[monthMatches.length - 1]] ?? 1) : 1;

  return year * 12 + month;
}

export interface SortToggleProps {
  value: SortMode;
  onChange: (next: SortMode) => void;
  layoutId: string;
  className?: string;
}

export function SortToggle({
  value,
  onChange,
  layoutId,
  className,
}: SortToggleProps): React.ReactElement {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      role="group"
      aria-label={t("sort.label")}
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-xl border border-border bg-surface/65 p-1",
        className
      )}
    >
      <ArrowDownUp
        className="mx-1.5 h-3 w-3 text-muted-foreground"
        strokeWidth={1.75}
        aria-hidden="true"
      />
      {(["top", "newer"] as const).map((mode) => {
        const active = value === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => onChange(mode)}
            aria-pressed={active}
            className={cn(
              "relative rounded-lg px-2.5 py-1 font-mono text-[11px] transition-colors",
              active
                ? "font-medium text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 480, damping: 36 }
                }
                className="absolute inset-0 rounded-lg bg-surface-elevated shadow-sm ring-1 ring-border"
              />
            )}
            <span className="relative z-10">{t(`sort.${mode}`)}</span>
          </button>
        );
      })}
    </div>
  );
}
