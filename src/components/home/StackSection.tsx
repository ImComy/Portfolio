"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Atom,
  Database,
  Figma,
  FileCode2,
  GitBranch,
  Layers,
  Puzzle,
  Server,
  Sparkles,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

type ProjectKey = "studysync" | "modaresy" | "mot7km" | "subany" | "imcomy";

interface ToolNode {
  id: string;
  label: string;
  Icon: LucideIcon;
  tone: "accent" | "warm";
  projects: ProjectKey[];
}

interface ProjectNode {
  id: ProjectKey;
  title: string;
  subtitle: string;
  href: string;
  logo: string;
  tone: "accent" | "warm";
}

const TOOLS: ToolNode[] = [
  {
    id: "react",
    label: "React",
    Icon: Atom,
    tone: "accent",
    projects: ["modaresy", "mot7km", "studysync", "imcomy"],
  },
  {
    id: "nextjs",
    label: "Next.js",
    Icon: Layers,
    tone: "accent",
    projects: ["mot7km", "studysync", "imcomy"],
  },
  {
    id: "typescript",
    label: "TypeScript",
    Icon: FileCode2,
    tone: "accent",
    projects: ["modaresy", "mot7km", "studysync", "imcomy", "subany"],
  },
  {
    id: "tailwind",
    label: "Tailwind CSS",
    Icon: Wind,
    tone: "accent",
    projects: ["modaresy", "mot7km", "studysync", "imcomy"],
  },
  {
    id: "node",
    label: "Node & Express",
    Icon: Server,
    tone: "warm",
    projects: ["modaresy", "studysync"],
  },
  {
    id: "mongodb",
    label: "MongoDB",
    Icon: Database,
    tone: "warm",
    projects: ["modaresy", "studysync"],
  },
  {
    id: "figma",
    label: "Figma",
    Icon: Figma,
    tone: "warm",
    projects: ["mot7km", "modaresy", "imcomy"],
  },
  {
    id: "motion",
    label: "Framer Motion",
    Icon: Sparkles,
    tone: "accent",
    projects: ["imcomy", "mot7km"],
  },
  {
    id: "wxt",
    label: "WXT Extensions",
    Icon: Puzzle,
    tone: "accent",
    projects: ["subany"],
  },
  {
    id: "git",
    label: "Git & Linux",
    Icon: GitBranch,
    tone: "warm",
    projects: ["modaresy", "mot7km", "studysync", "imcomy", "subany"],
  },
];

const PROJECTS: ProjectNode[] = [
  {
    id: "studysync",
    title: "StudySync",
    subtitle: "Graduation Project · MERN",
    href: "/projects/studysync",
    logo: "/projects/logos/studysync.png",
    tone: "accent",
  },
  {
    id: "modaresy",
    title: "Modaresy",
    subtitle: "Startup · Creativa 3rd Place",
    href: "/partnerships/modaresy",
    logo: "/partnerships/modaresy-logo.svg",
    tone: "warm",
  },
  {
    id: "mot7km",
    title: "Mot7km",
    subtitle: "Production Storefront · UI/UX",
    href: "/partnerships/mot7km",
    logo: "/partnerships/mot7km-logo.png",
    tone: "warm",
  },
  {
    id: "subany",
    title: "SubAny",
    subtitle: "Open Source · WXT Extension",
    href: "/projects/subany",
    logo: "/projects/logos/subany.png",
    tone: "accent",
  },
  {
    id: "imcomy",
    title: "imcomy.dev",
    subtitle: "Portfolio · Next.js & Canvas",
    href: "/#about-heading",
    logo: "/pfp.png",
    tone: "accent",
  },
];

interface EdgeCoord {
  key: string;
  toolId: string;
  projectId: ProjectKey;
  tone: "accent" | "warm";
  d: string;
}

/**
 * Interactive Stack <-> Shipped Proof Map:
 * Two clean columns inside one hairline dot-grid frame connected by live
 * SVG cubic Bezier traces. Hovering or tapping any tool lights up every project
 * it powers; hovering or tapping any project lights up its exact stack.
 */
export function StackSection(): React.ReactElement {
  const { t, locale } = useI18n();
  const prefersReducedMotion = useReducedMotion();

  const frameRef = useRef<HTMLDivElement>(null);
  const toolRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const projectRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const [hoveredTool, setHoveredTool] = useState<string | null>(null);
  const [hoveredProject, setHoveredProject] = useState<ProjectKey | null>(null);
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [edges, setEdges] = useState<EdgeCoord[]>([]);

  const activeToolId = hoveredTool ?? (hoveredProject ? null : selectedTool);
  const activeProjectId = hoveredProject;

  const computeEdges = useCallback((): void => {
    const frame = frameRef.current;
    if (!frame) return;

    const frameRect = frame.getBoundingClientRect();
    const isRtl = document.documentElement.dir === "rtl";
    const nextEdges: EdgeCoord[] = [];

    for (const tool of TOOLS) {
      const tEl = toolRefs.current[tool.id];
      if (!tEl) continue;
      const tRect = tEl.getBoundingClientRect();
      const x1 = isRtl
        ? tRect.left - frameRect.left
        : tRect.right - frameRect.left;
      const y1 = tRect.top + tRect.height * 0.5 - frameRect.top;

      for (const projId of tool.projects) {
        const pEl = projectRefs.current[projId];
        if (!pEl) continue;
        const pRect = pEl.getBoundingClientRect();
        const x2 = isRtl
          ? pRect.right - frameRect.left
          : pRect.left - frameRect.left;
        const y2 = pRect.top + pRect.height * 0.5 - frameRect.top;
        const mx = (x1 + x2) * 0.5;

        nextEdges.push({
          key: `${tool.id}-${projId}`,
          toolId: tool.id,
          projectId: projId,
          tone: tool.tone,
          d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${mx.toFixed(1)} ${y1.toFixed(1)}, ${mx.toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        });
      }
    }

    setEdges(nextEdges);
  }, []);

  useLayoutEffect(() => {
    computeEdges();
  }, [computeEdges, locale]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const ro = new ResizeObserver(computeEdges);
    ro.observe(frame);
    window.addEventListener("resize", computeEdges, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", computeEdges);
    };
  }, [computeEdges]);

  const hasFilter = activeToolId !== null || activeProjectId !== null;

  const isToolActive = (tool: ToolNode): boolean => {
    if (activeToolId) return tool.id === activeToolId;
    if (activeProjectId) return tool.projects.includes(activeProjectId);
    return false;
  };

  const isProjectActive = (project: ProjectNode): boolean => {
    if (activeProjectId) return project.id === activeProjectId;
    if (activeToolId) {
      const tNode = TOOLS.find((item) => item.id === activeToolId);
      return Boolean(tNode?.projects.includes(project.id));
    }
    return false;
  };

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

      {/* Wide Hairline Dot-Grid Map */}
      <div
        ref={frameRef}
        className="relative overflow-hidden rounded-xl border border-border bg-surface/50 p-4 sm:p-6 lg:p-8"
      >
        {/* Dot-grid background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />

        {/* Live SVG Cubic Bezier Trace Overlay (md+ where 2 columns sit side-by-side) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full md:block"
        >
          {edges.map((edge) => {
            const active =
              (activeToolId !== null && edge.toolId === activeToolId) ||
              (activeProjectId !== null && edge.projectId === activeProjectId);
            const dimmed = hasFilter && !active;

            return (
              <path
                key={edge.key}
                d={edge.d}
                fill="none"
                stroke={
                  active
                    ? edge.tone === "warm"
                      ? "hsl(var(--warm))"
                      : "hsl(var(--accent))"
                    : "hsl(var(--border))"
                }
                strokeWidth={active ? 1.75 : 1}
                strokeOpacity={active ? 0.92 : dimmed ? 0.14 : 0.65}
                className={
                  prefersReducedMotion
                    ? undefined
                    : "transition-[stroke,stroke-opacity,stroke-width] duration-200"
                }
              />
            );
          })}
        </svg>

        {/* Two Clean Sides: Tools (Left) <-> Shipped Proof (Right) */}
        <div className="relative z-20 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center md:gap-6">
          {/* Left Column: Core Tools */}
          <div className="space-y-3 md:col-span-5 lg:col-span-4">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {t("stackSection.toolsHeading")}
            </p>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-1">
              {TOOLS.map((tool) => {
                const Icon = tool.Icon;
                const active = isToolActive(tool);
                const dimmed = hasFilter && !active;

                return (
                  <button
                    key={tool.id}
                    ref={(el) => {
                      toolRefs.current[tool.id] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setHoveredTool(tool.id)}
                    onMouseLeave={() => setHoveredTool(null)}
                    onFocus={() => setHoveredTool(tool.id)}
                    onBlur={() => setHoveredTool(null)}
                    onClick={() =>
                      setSelectedTool((prev) =>
                        prev === tool.id ? null : tool.id
                      )
                    }
                    aria-pressed={selectedTool === tool.id}
                    className={cn(
                      "group flex items-center justify-between gap-2.5 rounded-lg border px-3 py-2 text-left transition-all duration-150 rtl:text-right",
                      active
                        ? tool.tone === "warm"
                          ? "border-warm/60 bg-surface-elevated shadow-sm"
                          : "border-accent/60 bg-surface-elevated shadow-sm"
                        : "border-border/80 bg-surface-elevated/75 hover:border-foreground/25 hover:bg-surface-elevated",
                      dimmed && "opacity-40"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 transition-colors",
                          active
                            ? tool.tone === "warm"
                              ? "text-warm"
                              : "text-accent"
                            : "text-muted-foreground group-hover:text-foreground"
                        )}
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                      <span className="truncate font-mono text-xs font-medium text-foreground">
                        {tool.label}
                      </span>
                    </span>

                    <span
                      className={cn(
                        "hidden font-mono text-[10px] tabular-nums sm:inline",
                        active ? "text-foreground/80" : "text-muted-foreground"
                      )}
                    >
                      {tool.projects.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Center spacer for Bezier traces */}
          <div className="hidden md:col-span-2 md:block lg:col-span-4" />

          {/* Right Column: Actual Shipped Projects */}
          <div className="space-y-3 md:col-span-5 lg:col-span-4">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {t("stackSection.projectsHeading")}
            </p>
            <div className="space-y-2.5">
              {PROJECTS.map((project) => {
                const active = isProjectActive(project);
                const dimmed = hasFilter && !active;

                return (
                  <Link
                    key={project.id}
                    ref={(el) => {
                      projectRefs.current[project.id] = el;
                    }}
                    href={project.href}
                    onMouseEnter={() => setHoveredProject(project.id)}
                    onMouseLeave={() => setHoveredProject(null)}
                    onFocus={() => setHoveredProject(project.id)}
                    onBlur={() => setHoveredProject(null)}
                    className={cn(
                      "group flex items-center justify-between gap-3 rounded-xl border p-3 transition-all duration-150",
                      active
                        ? project.tone === "warm"
                          ? "border-warm/60 bg-surface-elevated shadow-sm"
                          : "border-accent/60 bg-surface-elevated shadow-sm"
                        : "border-border/80 bg-surface-elevated/75 hover:border-foreground/25 hover:bg-surface-elevated",
                      dimmed && "opacity-40"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-surface p-1">
                        <img
                          src={project.logo}
                          alt=""
                          aria-hidden="true"
                          width={28}
                          height={28}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-serif text-base font-medium tracking-tight text-foreground">
                          {project.title}
                        </p>
                        <p className="truncate font-mono text-[10px] text-muted-foreground">
                          {project.subtitle}
                        </p>
                      </div>
                    </div>

                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
