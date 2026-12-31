"use client";

import React, { useCallback, useState } from "react";
import { Minus, Plus, RotateCcw, type LucideIcon } from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

export interface BlueprintTool {
  key: string;
  Icon: LucideIcon;
}

export interface StackBlueprintStageProps {
  shelfId: string;
  tone: "accent" | "warm";
  tools: BlueprintTool[];
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Interactive Zoomable System Blueprint Canvas:
 * Displays the active domain's tools as connected architectural blocks
 * on a dot-grid canvas with orthogonal circuit traces and +/-/Reset zoom.
 * Hovering or tapping any block illuminates its trace; zooming in reveals
 * deeper usage context inside every block.
 */
export function StackBlueprintStage({
  shelfId,
  tone,
  tools,
}: StackBlueprintStageProps): React.ReactElement {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [activeKey, setActiveKey] = useState<string | null>(
    tools[0]?.key ?? null
  );
  const [zoom, setZoom] = useState<number>(1);

  const adjustZoom = useCallback((delta: number): void => {
    setZoom((prev) => Number(clamp(prev + delta, 0.85, 1.25).toFixed(2)));
  }, []);

  const resetView = useCallback((): void => {
    setZoom(1);
    setActiveKey(tools[0]?.key ?? null);
  }, [tools]);

  const isWarm = tone === "warm";
  const showFullNotes = zoom >= 1.12;
  const selectedTool =
    tools.find((item) => item.key === activeKey) ?? tools[0] ?? null;

  return (
    <div className="relative flex min-h-[380px] w-full flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface/65 sm:min-h-[420px]">
      {/* Architectural dot-grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Top Toolbar: Active Domain Label + Zoom Controls */}
      <div className="relative z-20 flex items-center justify-between gap-3 border-b border-border/70 bg-surface-elevated/70 px-4 py-2.5 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn(
              "h-2 w-2 rounded-sm",
              isWarm ? "bg-warm" : "bg-accent"
            )}
          />
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-foreground">
            {t(`stackSection.shelves.${shelfId}.title`)}
          </span>
        </div>

        <div className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-surface-elevated p-0.5 shadow-sm">
          <button
            type="button"
            onClick={() => adjustZoom(-0.15)}
            aria-label={t("stackSection.zoomOut")}
            title={t("stackSection.zoomOut")}
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
          >
            <Minus className="h-3 w-3" strokeWidth={1.85} aria-hidden="true" />
          </button>
          <span className="min-w-[2.8rem] text-center font-mono text-[10px] tabular-nums text-muted-foreground">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => adjustZoom(0.15)}
            aria-label={t("stackSection.zoomIn")}
            title={t("stackSection.zoomIn")}
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
          >
            <Plus className="h-3 w-3" strokeWidth={1.85} aria-hidden="true" />
          </button>
          <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-border" />
          <button
            type="button"
            onClick={resetView}
            aria-label={t("stackSection.resetView")}
            title={t("stackSection.resetView")}
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" strokeWidth={1.85} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Interactive Blueprint Grid */}
      <div className="relative z-10 flex flex-1 items-center justify-center overflow-hidden p-5 sm:p-7">
        {/* Subtle center crosshairs / circuit bus lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-1/2 h-px -translate-y-1/2 bg-border/60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-10 left-1/2 w-px -translate-x-1/2 bg-border/60"
        />

        <div
          className={cn(
            "relative grid w-full max-w-lg gap-3.5 transition-transform",
            prefersReducedMotion ? "duration-75" : "duration-200 ease-out",
            tools.length === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"
          )}
          style={{
            transform: `scale(${zoom})`,
          }}
        >
          {tools.map(({ key, Icon }) => {
            const isSelected = activeKey === key;
            const toolBase = `stackSection.shelves.${shelfId}.tools.${key}`;

            return (
              <button
                key={key}
                type="button"
                onMouseEnter={() => setActiveKey(key)}
                onFocus={() => setActiveKey(key)}
                onClick={() => setActiveKey(key)}
                aria-pressed={isSelected}
                className={cn(
                  "group relative flex flex-col justify-between gap-2.5 rounded-xl border p-4 text-left transition-all duration-200 rtl:text-right",
                  isSelected
                    ? isWarm
                      ? "border-warm/65 bg-surface-elevated shadow-md ring-1 ring-warm/25"
                      : "border-accent/65 bg-surface-elevated shadow-md ring-1 ring-accent/25"
                    : "border-border/90 bg-surface-elevated/80 hover:border-foreground/25 hover:bg-surface-elevated"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-surface transition-colors",
                        isSelected
                          ? isWarm
                            ? "border-warm/45 text-warm"
                            : "border-accent/45 text-accent"
                          : "border-border text-muted-foreground group-hover:text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {t(`${toolBase}.name`)}
                    </span>
                  </div>

                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-1.5 w-1.5 rounded-full transition-colors",
                      isSelected
                        ? isWarm
                          ? "bg-warm"
                          : "bg-accent"
                        : "bg-border"
                    )}
                  />
                </div>

                <p
                  className={cn(
                    "text-xs leading-relaxed text-muted-foreground",
                    !showFullNotes && "line-clamp-2"
                  )}
                >
                  {t(`${toolBase}.note`)}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Detail Bar */}
      <div className="relative z-20 border-t border-border/70 bg-surface-elevated/85 px-4 py-2.5 backdrop-blur-sm">
        {selectedTool ? (
          <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <span
              className={cn(
                "shrink-0 font-mono text-xs font-semibold",
                isWarm ? "text-warm" : "text-accent"
              )}
            >
              {t(`stackSection.shelves.${shelfId}.tools.${selectedTool.key}.name`)}
            </span>
            <span className="truncate text-xs text-foreground/85">
              {t(`stackSection.shelves.${shelfId}.tools.${selectedTool.key}.note`)}
            </span>
          </div>
        ) : (
          <p className="text-center font-mono text-[11px] text-muted-foreground">
            {t("stackSection.nodeHint")}
          </p>
        )}
      </div>
    </div>
  );
}
