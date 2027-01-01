import React from "react";
import { cn } from "@/lib/cn";

export interface DetailMetric {
  label: string;
  value: string;
  tone?: "accent" | "warm";
}

export interface DetailMetricsBarProps {
  metrics: DetailMetric[];
  className?: string;
}

/**
 * Reusable 3-column dot-grid technical metric strip for Project, Partnership,
 * and Certification detail pages.
 */
export function DetailMetricsBar({
  metrics,
  className,
}: DetailMetricsBarProps): React.ReactElement | null {
  if (metrics.length === 0) return null;

  return (
    <div
      className={cn(
        "relative grid grid-cols-1 gap-3 overflow-hidden rounded-xl border border-border bg-surface/65 p-3.5 shadow-sm sm:grid-cols-3 sm:p-4",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40 dark:opacity-30"
        style={{
          backgroundImage: "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />

      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="relative rounded-lg border border-border/80 bg-surface-elevated/90 px-3.5 py-2.5 shadow-sm"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
            {metric.label}
          </p>
          <p
            className={cn(
              "mt-1 font-serif text-lg font-medium leading-snug tracking-tight sm:text-xl",
              metric.tone === "warm" ? "text-warm" : "text-foreground"
            )}
          >
            {metric.value}
          </p>
        </div>
      ))}
    </div>
  );
}
