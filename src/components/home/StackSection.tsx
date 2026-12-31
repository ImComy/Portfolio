"use client";

import React, { useCallback, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Atom,
  Binary,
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
  type LucideIcon,
} from "lucide-react";
import {
  StackBlueprintStage,
  type BlueprintTool,
} from "@/components/home/StackBlueprintStage";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

type ShelfId = "frontend" | "backend" | "design" | "infra" | "cs";

interface ShelfDomain {
  id: ShelfId;
  tone: "accent" | "warm";
  Icon: LucideIcon;
  tools: BlueprintTool[];
}

const STACK_DOMAINS: ShelfDomain[] = [
  {
    id: "frontend",
    tone: "accent",
    Icon: Layers,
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
    tools: [
      { key: "cpp", Icon: Braces },
      { key: "python", Icon: FileCode2 },
      { key: "dsa", Icon: Binary },
      { key: "systems", Icon: HardDrive },
    ],
  },
];

/**
 * Stack & Tools Section (opposite orientation from About Me):
 * - Left (`lg:col-span-7`): Interactive Zoomable System Blueprint Stage.
 * - Right (`lg:col-span-5`): Clean vertical editorial index rail (no tilted boxes).
 */
export function StackSection(): React.ReactElement {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const activeDomain = STACK_DOMAINS[selectedIdx] ?? STACK_DOMAINS[0];

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>): void => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIdx((prev) => (prev + 1) % STACK_DOMAINS.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIdx(
          (prev) => (prev - 1 + STACK_DOMAINS.length) % STACK_DOMAINS.length
        );
      }
    },
    []
  );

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

      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Interactive Blueprint Stage */}
        <div className="order-2 lg:order-1 lg:col-span-7">
          <StackBlueprintStage
            key={activeDomain.id}
            shelfId={activeDomain.id}
            tone={activeDomain.tone}
            tools={activeDomain.tools}
          />
        </div>

        {/* Right: Clean Editorial Domain Index Rail */}
        <div
          role="listbox"
          aria-label={t("home.stackHeading")}
          onKeyDown={handleKeyDown}
          className="order-1 divide-y divide-border border-y border-border lg:order-2 lg:col-span-5"
        >
          {STACK_DOMAINS.map((domain, idx) => {
            const isSelected = idx === selectedIdx;
            const isWarm = domain.tone === "warm";
            const DomainIcon = domain.Icon;

            return (
              <button
                key={domain.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => setSelectedIdx(idx)}
                className={cn(
                  "group relative flex w-full items-center justify-between gap-3 px-3 py-4 text-left transition-colors duration-150 rtl:text-right",
                  isSelected
                    ? "bg-surface/65"
                    : "hover:bg-surface/35"
                )}
              >
                {/* Smooth animated active indicator bar */}
                {isSelected && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : "stack-rail-active"}
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-y-2 start-0 w-[2.5px] rounded-full",
                      isWarm ? "bg-warm" : "bg-accent"
                    )}
                  />
                )}

                <div className="flex min-w-0 items-center gap-3 ps-1.5">
                  <DomainIcon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      isSelected
                        ? isWarm
                          ? "text-warm"
                          : "text-accent"
                        : "text-muted-foreground group-hover:text-foreground"
                    )}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-baseline gap-2">
                      <h3
                        className={cn(
                          "truncate font-serif text-lg font-medium tracking-tight transition-colors",
                          isSelected
                            ? "text-foreground"
                            : "text-foreground/75 group-hover:text-foreground"
                        )}
                      >
                        {t(`stackSection.shelves.${domain.id}.title`)}
                      </h3>
                      <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                        {domain.tools.length}
                      </span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {t(`stackSection.shelves.${domain.id}.subtitle`)}
                    </p>
                  </div>
                </div>

                <ArrowLeft
                  className={cn(
                    "hidden h-3.5 w-3.5 shrink-0 transition-all duration-150 lg:block rtl:-scale-x-100",
                    isSelected
                      ? isWarm
                        ? "translate-x-0 text-warm opacity-100"
                        : "translate-x-0 text-accent opacity-100"
                      : "translate-x-1 text-muted-foreground opacity-0 group-hover:translate-x-0 group-hover:opacity-60"
                  )}
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
