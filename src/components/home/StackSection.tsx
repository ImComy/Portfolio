"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Atom,
  Binary,
  BookOpen,
  Box,
  Braces,
  Cpu,
  Database,
  Figma,
  FileCode2,
  GitBranch,
  HardDrive,
  Layers,
  Palette,
  PenTool,
  Route,
  Server,
  Sparkles,
  Table2,
  Terminal,
  Wind,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

type ShelfId = "frontend" | "backend" | "design" | "infra" | "cs";

interface ShelfTool {
  key: string;
  Icon: LucideIcon;
}

interface ShelfSpine {
  id: ShelfId;
  tone: "accent" | "warm";
  Icon: LucideIcon;
  heightClass: string;
  tools: ShelfTool[];
}

const SHELF_SPINES: ShelfSpine[] = [
  {
    id: "frontend",
    tone: "accent",
    Icon: Layers,
    heightClass: "h-[210px] sm:h-[280px]",
    tools: [
      { key: "react", Icon: Atom },
      { key: "nextjs", Icon: Layers },
      { key: "typescript", Icon: FileCode2 },
      { key: "tailwind", Icon: Wind },
    ],
  },
  {
    id: "backend",
    tone: "warm",
    Icon: Server,
    heightClass: "h-[198px] sm:h-[264px]",
    tools: [
      { key: "node", Icon: Server },
      { key: "express", Icon: Route },
      { key: "mongodb", Icon: Database },
      { key: "sql", Icon: Table2 },
    ],
  },
  {
    id: "design",
    tone: "warm",
    Icon: Palette,
    heightClass: "h-[204px] sm:h-[272px]",
    tools: [
      { key: "figma", Icon: Figma },
      { key: "illustrator", Icon: PenTool },
      { key: "motion", Icon: Sparkles },
    ],
  },
  {
    id: "infra",
    tone: "accent",
    Icon: Terminal,
    heightClass: "h-[192px] sm:h-[258px]",
    tools: [
      { key: "docker", Icon: Box },
      { key: "git", Icon: GitBranch },
      { key: "linux", Icon: Terminal },
      { key: "cicd", Icon: Workflow },
    ],
  },
  {
    id: "cs",
    tone: "accent",
    Icon: Cpu,
    heightClass: "h-[206px] sm:h-[276px]",
    tools: [
      { key: "cpp", Icon: Braces },
      { key: "python", Icon: FileCode2 },
      { key: "dsa", Icon: Binary },
      { key: "systems", Icon: HardDrive },
    ],
  },
];

/**
 * Bookshelf / Vinyl Crate Stack Section:
 * Vertical spines stand side-by-side on a shelf; hovering peeks a spine upward,
 * and clicking pulls it out into a flat editorial spread with tool icons and
 * honest 1-line notes on where each tool was used.
 */
export function StackSection(): React.ReactElement {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<ShelfId | null>("frontend");

  const activeSpine = SHELF_SPINES.find((s) => s.id === selectedId) ?? null;

  return (
    <section aria-labelledby="stack-heading">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="stack-heading"
          className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground"
        >
          {t("home.stackHeading")}
        </h2>
        <p className="font-mono text-[11px] text-muted-foreground">
          {t("stackSection.hint")}
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Bookshelf / Vinyl Crate Spines */}
        <div className="relative flex flex-col justify-end overflow-hidden rounded-xl border border-border bg-surface/65 px-4 pb-6 pt-12 sm:px-6 lg:col-span-5">
          {/* Subtle architectural dot background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />

          {/* Standing vertical spines */}
          <div className="relative z-10 flex w-full items-end justify-center gap-1.5 sm:gap-2.5">
            {SHELF_SPINES.map((spine) => {
              const isSelected = selectedId === spine.id;
              const isWarm = spine.tone === "warm";
              const SpineIcon = spine.Icon;

              return (
                <button
                  key={spine.id}
                  type="button"
                  onClick={() =>
                    setSelectedId((prev) => (prev === spine.id ? null : spine.id))
                  }
                  aria-label={t(`stackSection.shelves.${spine.id}.title`)}
                  aria-pressed={isSelected}
                  className={cn(
                    "group relative flex max-w-[54px] flex-1 flex-col items-center justify-between rounded-t-lg rounded-b-sm border px-1 py-3 transition-all sm:w-14 sm:max-w-none sm:flex-none sm:px-1.5 sm:py-3.5",
                    prefersReducedMotion ? "duration-75" : "duration-200 ease-out",
                    spine.heightClass,
                    isSelected
                      ? isWarm
                        ? "-translate-y-5 border-warm/75 bg-surface-elevated shadow-lg ring-1 ring-warm/30"
                        : "-translate-y-5 border-accent/75 bg-surface-elevated shadow-lg ring-1 ring-accent/30"
                      : cn(
                          "border-border bg-surface-elevated/85 shadow-sm hover:-translate-y-3",
                          isWarm
                            ? "hover:border-warm/55"
                            : "hover:border-accent/55"
                        )
                  )}
                >
                  {/* Top spine icon & subtle binding groove */}
                  <div className="flex flex-col items-center gap-2">
                    <SpineIcon
                      className={cn(
                        "h-3.5 w-3.5 transition-colors",
                        isSelected
                          ? isWarm
                            ? "text-warm"
                            : "text-accent"
                          : "text-muted-foreground group-hover:text-foreground"
                      )}
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                    <span
                      aria-hidden="true"
                      className="h-px w-5 bg-border/80"
                    />
                  </div>

                  {/* Vertical rotated spine label */}
                  <span
                    className={cn(
                      "select-none font-mono text-[10px] font-semibold tracking-[0.2em] transition-colors sm:text-[11px]",
                      "[writing-mode:vertical-rl] rotate-180",
                      isSelected
                        ? isWarm
                          ? "text-warm"
                          : "text-accent"
                        : "text-foreground/80 group-hover:text-foreground"
                    )}
                  >
                    {t(`stackSection.shelves.${spine.id}.spine`)}
                  </span>

                  {/* Bottom binding groove */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "h-1 w-6 rounded-full transition-colors",
                      isSelected
                        ? isWarm
                          ? "bg-warm/65"
                          : "bg-accent/65"
                        : "bg-border/70"
                    )}
                  />
                </button>
              );
            })}
          </div>

          {/* Crisp shelf ledge */}
          <div
            aria-hidden="true"
            className="relative z-10 mx-auto h-1.5 w-full max-w-[340px] rounded-full border border-border bg-surface-elevated shadow-sm"
          />
        </div>

        {/* Right: Open Flat Spread */}
        <div className="flex flex-col justify-between rounded-xl border border-border bg-surface/45 p-5 sm:p-6 lg:col-span-7">
          <AnimatePresence mode="wait" initial={false}>
            {activeSpine ? (
              <motion.div
                key={activeSpine.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className="flex h-full flex-col justify-between gap-5"
              >
                {/* Spread Header */}
                <div className="flex items-start justify-between gap-4 border-b border-border/70 pb-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border bg-surface-elevated",
                        activeSpine.tone === "warm"
                          ? "border-warm/40 text-warm"
                          : "border-accent/40 text-accent"
                      )}
                    >
                      <activeSpine.Icon
                        className="h-4 w-4"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-serif text-2xl font-medium tracking-tight text-foreground">
                        {t(`stackSection.shelves.${activeSpine.id}.title`)}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {t(`stackSection.shelves.${activeSpine.id}.subtitle`)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label={t("stackSection.closeSpread")}
                    title={t("stackSection.closeSpread")}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-elevated text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.85} aria-hidden="true" />
                  </button>
                </div>

                {/* Open Spread Tool Grid with Honest 1-Line Notes */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {activeSpine.tools.map(({ key, Icon }) => {
                    const toolBase = `stackSection.shelves.${activeSpine.id}.tools.${key}`;
                    return (
                      <div
                        key={key}
                        className="flex items-start gap-3 rounded-lg border border-border/80 bg-surface-elevated/75 p-3.5"
                      >
                        <div
                          className={cn(
                            "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface",
                            activeSpine.tone === "warm"
                              ? "text-warm"
                              : "text-accent"
                          )}
                        >
                          <Icon
                            className="h-4 w-4"
                            strokeWidth={1.8}
                            aria-hidden="true"
                          />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <p className="font-mono text-xs font-semibold text-foreground">
                            {t(`${toolBase}.name`)}
                          </p>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {t(`${toolBase}.note`)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty-shelf"
                initial={prefersReducedMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex h-full flex-col justify-center gap-4 py-6"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-elevated text-accent">
                  <BookOpen className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-serif text-2xl font-medium tracking-tight text-foreground">
                    {t("stackSection.defaultTitle")}
                  </h3>
                  <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
                    {t("stackSection.defaultBody")}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
