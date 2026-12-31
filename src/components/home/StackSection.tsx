"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Atom,
  Binary,
  Box,
  Braces,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Database,
  Figma,
  FileCode2,
  GitBranch,
  Globe,
  HardDrive,
  Layers,
  Palette,
  PenTool,
  Puzzle,
  Route,
  Send,
  Server,
  Smartphone,
  Sparkles,
  Table2,
  Terminal,
  Wind,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useAtmosphere } from "@/hooks/useAtmosphere";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

type ShelfId = "frontend" | "backend" | "design" | "infra" | "cs";

type ProjectKey =
  | "studysync"
  | "modaresy"
  | "mot7km"
  | "subany"
  | "cipher"
  | "donation"
  | "gymrat"
  | "ttt"
  | "imcomy";

interface ToolNode {
  id: string;
  label: string;
  Icon: LucideIcon;
  projects: ProjectKey[];
}

interface DomainSpec {
  id: ShelfId;
  accentLight: [number, number, number];
  accentDark: [number, number, number];
  Icon: LucideIcon;
  tools: ToolNode[];
}

interface ProjectNode {
  id: ProjectKey;
  title: string;
  subtitle: string;
  href: string;
  logo: string;
}

const STACK_DOMAINS: DomainSpec[] = [
  {
    id: "frontend",
    accentLight: [211, 72, 42],
    accentDark: [214, 82, 68],
    Icon: Layers,
    tools: [
      { id: "react", label: "React.js", Icon: Atom, projects: ["modaresy", "mot7km", "studysync", "cipher", "ttt", "imcomy"] },
      { id: "nextjs", label: "Next.js", Icon: Layers, projects: ["mot7km", "studysync", "gymrat", "imcomy"] },
      { id: "ts", label: "TypeScript", Icon: FileCode2, projects: ["modaresy", "mot7km", "studysync", "subany", "cipher", "gymrat", "imcomy"] },
      { id: "js", label: "JavaScript", Icon: Code2, projects: ["modaresy", "mot7km", "ttt", "subany"] },
      { id: "htmlcss", label: "HTML5 & CSS3", Icon: Globe, projects: ["modaresy", "mot7km", "studysync", "gymrat", "ttt", "imcomy"] },
      { id: "tailwind", label: "Tailwind CSS", Icon: Wind, projects: ["modaresy", "mot7km", "studysync", "cipher", "gymrat", "imcomy"] },
      { id: "bootstrap", label: "Bootstrap & SASS", Icon: Palette, projects: ["modaresy", "mot7km"] },
      { id: "radix", label: "Radix UI & MUI", Icon: Box, projects: ["mot7km", "studysync", "imcomy"] },
      { id: "motion", label: "Framer Motion", Icon: Sparkles, projects: ["imcomy", "mot7km"] },
      { id: "redux", label: "Redux & jQuery", Icon: Workflow, projects: ["imcomy", "studysync"] },
      { id: "rn", label: "React Native", Icon: Smartphone, projects: ["studysync"] },
    ],
  },
  {
    id: "backend",
    accentLight: [176, 56, 34],
    accentDark: [176, 56, 56],
    Icon: Server,
    tools: [
      { id: "node", label: "Node.js", Icon: Server, projects: ["modaresy", "studysync", "ttt"] },
      { id: "express", label: "Express.js", Icon: Route, projects: ["modaresy", "studysync", "ttt"] },
      { id: "mongodb", label: "MongoDB", Icon: Database, projects: ["modaresy", "studysync"] },
      { id: "mongoose", label: "Mongoose", Icon: HardDrive, projects: ["modaresy", "studysync"] },
      { id: "dotnet", label: ".NET", Icon: Cpu, projects: ["donation"] },
      { id: "sqlserver", label: "SQL Server", Icon: Table2, projects: ["donation"] },
      { id: "rest", label: "REST APIs", Icon: Workflow, projects: ["modaresy", "mot7km", "studysync", "donation", "ttt"] },
    ],
  },
  {
    id: "design",
    accentLight: [28, 72, 44],
    accentDark: [36, 78, 66],
    Icon: Palette,
    tools: [
      { id: "figma", label: "Figma", Icon: Figma, projects: ["mot7km", "modaresy", "studysync", "imcomy"] },
      { id: "illustrator", label: "Adobe Illustrator", Icon: PenTool, projects: ["mot7km", "modaresy", "imcomy"] },
      { id: "systems", label: "Design Systems", Icon: Layers, projects: ["mot7km", "imcomy"] },
      { id: "prototyping", label: "UI/UX Prototyping", Icon: Sparkles, projects: ["mot7km", "modaresy", "studysync"] },
    ],
  },
  {
    id: "infra",
    accentLight: [224, 58, 46],
    accentDark: [224, 72, 70],
    Icon: Terminal,
    tools: [
      { id: "git", label: "Git", Icon: GitBranch, projects: ["modaresy", "mot7km", "studysync", "subany", "cipher", "donation", "gymrat", "ttt", "imcomy"] },
      { id: "docker", label: "Docker", Icon: Box, projects: ["studysync", "modaresy"] },
      { id: "cicd", label: "CI/CD Pipelines", Icon: Workflow, projects: ["mot7km", "imcomy", "subany"] },
      { id: "wxt", label: "WXT (Extensions)", Icon: Puzzle, projects: ["subany"] },
      { id: "pwa", label: "PWAs / Workbox", Icon: Smartphone, projects: ["cipher"] },
      { id: "linux", label: "Linux & VIM", Icon: Terminal, projects: ["studysync", "subany", "imcomy"] },
      { id: "postman", label: "Postman", Icon: Send, projects: ["modaresy", "studysync", "donation", "ttt"] },
    ],
  },
  {
    id: "cs",
    accentLight: [28, 76, 44],
    accentDark: [38, 82, 64],
    Icon: Cpu,
    tools: [
      { id: "lang-js", label: "JavaScript / TS", Icon: FileCode2, projects: ["modaresy", "mot7km", "studysync", "subany", "cipher", "gymrat", "ttt", "imcomy"] },
      { id: "cpp", label: "C / C++", Icon: Braces, projects: ["studysync"] },
      { id: "python", label: "Python", Icon: Binary, projects: ["studysync"] },
      { id: "csharp", label: "C#", Icon: Code2, projects: ["donation"] },
      { id: "sql", label: "SQL", Icon: Table2, projects: ["donation", "studysync"] },
      { id: "bash", label: "Bash", Icon: Terminal, projects: ["imcomy", "subany"] },
    ],
  },
];

const PROJECTS: ProjectNode[] = [
  { id: "studysync", title: "StudySync", subtitle: "Graduation Project · MERN", href: "/projects/studysync", logo: "/projects/logos/studysync.png" },
  { id: "modaresy", title: "Modaresy", subtitle: "Startup · Creativa 3rd", href: "/partnerships/modaresy", logo: "/partnerships/modaresy-logo.svg" },
  { id: "mot7km", title: "Mot7km", subtitle: "Production Storefront", href: "/partnerships/mot7km", logo: "/partnerships/mot7km-logo.png" },
  { id: "subany", title: "SubAny", subtitle: "Open Source · WXT", href: "/projects/subany", logo: "/projects/logos/subany.png" },
  { id: "cipher", title: "Classic Cipher Tool", subtitle: "Cryptography PWA", href: "/projects/classic-cipher-tool", logo: "/projects/logos/classic-cipher-tool.svg" },
  { id: "donation", title: "Donation Mgmt", subtitle: ".NET & SQL Server", href: "/projects", logo: "/projects/logos/donation-management-system.svg" },
  { id: "gymrat", title: "GymRat", subtitle: "Next.js Fitness UI", href: "/projects", logo: "/projects/logos/gymrat.svg" },
  { id: "ttt", title: "Special Tic-Tac-Toe", subtitle: "Multiplayer MERN", href: "/projects", logo: "/projects/logos/special-tic-tac-toe.svg" },
  { id: "imcomy", title: "imcomy.dev", subtitle: "Portfolio · Next.js", href: "/#about-heading", logo: "/pfp.png" },
];

interface EdgeCoord {
  key: string;
  kind: "domain-tool" | "tool-project";
  toolId: string;
  projectId?: ProjectKey;
  d: string;
}

/**
 * Adaptive 3-Column Connected Dependency Graph:
 * - Desktop (`md+`): 3-column SVG Bezier graph (Stack Categories -> Technologies -> Shipped Proof)
 *   with crisp Light & Dark mode contrast.
 * - Mobile (`< md`): Compact scrollable category pills + 2-col tool chips + immediate
 *   filtered/connected project chips right below so there is zero long vertical scroll wall.
 */
export function StackSection(): React.ReactElement {
  const { t, locale } = useI18n();
  const { activeScene } = useAtmosphere();
  const isDay = activeScene === "day";
  const prefersReducedMotion = useReducedMotion();

  const frameRef = useRef<HTMLDivElement>(null);
  const mobileFrameRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const domainRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const toolRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const projectRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const mobileDomainRef = useRef<HTMLDivElement | null>(null);
  const mobileToolRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mobileProjectRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);
  const [hoveredProject, setHoveredProject] = useState<ProjectKey | null>(null);
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [edges, setEdges] = useState<EdgeCoord[]>([]);
  const [mobileEdges, setMobileEdges] = useState<EdgeCoord[]>([]);

  const activeDomain = STACK_DOMAINS[selectedIdx] ?? STACK_DOMAINS[0];
  const activeAccent = isDay
    ? activeDomain.accentLight
    : activeDomain.accentDark;
  const accentCss = `hsl(${activeAccent[0]}, ${activeAccent[1]}%, ${activeAccent[2]}%)`;
  const accentTintCss = `hsla(${activeAccent[0]}, ${activeAccent[1]}%, ${activeAccent[2]}%, ${isDay ? 0.1 : 0.14})`;

  const activeToolId = hoveredTool ?? (hoveredProject ? null : selectedTool);
  const activeProjectId = hoveredProject;

  const selectDomain = useCallback((idx: number): void => {
    const normalized = (idx + STACK_DOMAINS.length) % STACK_DOMAINS.length;
    setSelectedIdx(normalized);
    setHoveredTool(null);
    setSelectedTool(null);
  }, []);

  const mobileActiveTool =
    activeDomain.tools.find((item) => item.id === selectedTool) ??
    activeDomain.tools[0];
  const mobileProjects = PROJECTS.filter((p) =>
    mobileActiveTool ? mobileActiveTool.projects.includes(p.id) : true
  );

  const computeEdges = useCallback((): void => {
    const frame = frameRef.current;
    if (frame && frame.offsetWidth > 0) {
      const frameRect = frame.getBoundingClientRect();
      const isRtl = document.documentElement.dir === "rtl";
      const nextEdges: EdgeCoord[] = [];

      const dEl = domainRefs.current[activeDomain.id];
      const dRect = dEl?.getBoundingClientRect();

      for (const tool of activeDomain.tools) {
        const tEl = toolRefs.current[tool.id];
        if (!tEl) continue;
        const tRect = tEl.getBoundingClientRect();

        if (dRect) {
          const dx1 = isRtl
            ? dRect.left - frameRect.left
            : dRect.right - frameRect.left;
          const dy1 = dRect.top + dRect.height * 0.5 - frameRect.top;
          const tx2 = isRtl
            ? tRect.right - frameRect.left
            : tRect.left - frameRect.left;
          const ty2 = tRect.top + tRect.height * 0.5 - frameRect.top;
          const dmx = (dx1 + tx2) * 0.5;

          nextEdges.push({
            key: `dom-${activeDomain.id}-${tool.id}`,
            kind: "domain-tool",
            toolId: tool.id,
            d: `M ${dx1.toFixed(1)} ${dy1.toFixed(1)} C ${dmx.toFixed(1)} ${dy1.toFixed(1)}, ${dmx.toFixed(1)} ${ty2.toFixed(1)}, ${tx2.toFixed(1)} ${ty2.toFixed(1)}`,
          });
        }

        const tx1 = isRtl
          ? tRect.left - frameRect.left
          : tRect.right - frameRect.left;
        const ty1 = tRect.top + tRect.height * 0.5 - frameRect.top;

        for (const projId of tool.projects) {
          const pEl = projectRefs.current[projId];
          if (!pEl) continue;
          const pRect = pEl.getBoundingClientRect();
          const px2 = isRtl
            ? pRect.right - frameRect.left
            : pRect.left - frameRect.left;
          const py2 = pRect.top + pRect.height * 0.5 - frameRect.top;
          const pmx = (tx1 + px2) * 0.5;

          nextEdges.push({
            key: `tool-${tool.id}-${projId}`,
            kind: "tool-project",
            toolId: tool.id,
            projectId: projId,
            d: `M ${tx1.toFixed(1)} ${ty1.toFixed(1)} C ${pmx.toFixed(1)} ${ty1.toFixed(1)}, ${pmx.toFixed(1)} ${py2.toFixed(1)}, ${px2.toFixed(1)} ${py2.toFixed(1)}`,
          });
        }
      }

      setEdges(nextEdges);
    }

    const mFrame = mobileFrameRef.current;
    if (mFrame && mFrame.offsetWidth > 0) {
      const mRect = mFrame.getBoundingClientRect();
      const nextMobileEdges: EdgeCoord[] = [];
      const mdEl = mobileDomainRef.current;
      const mdRect = mdEl?.getBoundingClientRect();

      for (const tool of activeDomain.tools) {
        const mtEl = mobileToolRefs.current[tool.id];
        if (!mtEl) continue;
        const mtRect = mtEl.getBoundingClientRect();

        if (mdRect) {
          const x1 = mdRect.left + mdRect.width * 0.5 - mRect.left;
          const y1 = mdRect.bottom - mRect.top;
          const x2 = mtRect.left + mtRect.width * 0.5 - mRect.left;
          const y2 = mtRect.top - mRect.top;
          const my = (y1 + y2) * 0.5;

          nextMobileEdges.push({
            key: `m-dom-${activeDomain.id}-${tool.id}`,
            kind: "domain-tool",
            toolId: tool.id,
            d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${my.toFixed(1)}, ${x2.toFixed(1)} ${my.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`,
          });
        }

        if (mobileActiveTool && tool.id === mobileActiveTool.id) {
          const tx1 = mtRect.left + mtRect.width * 0.5 - mRect.left;
          const ty1 = mtRect.bottom - mRect.top;

          for (const projId of tool.projects) {
            const mpEl = mobileProjectRefs.current[projId];
            if (!mpEl) continue;
            const mpRect = mpEl.getBoundingClientRect();
            const px2 = mpRect.left + mpRect.width * 0.5 - mRect.left;
            const py2 = mpRect.top - mRect.top;
            const pmy = (ty1 + py2) * 0.5;

            nextMobileEdges.push({
              key: `m-tool-${tool.id}-${projId}`,
              kind: "tool-project",
              toolId: tool.id,
              projectId: projId,
              d: `M ${tx1.toFixed(1)} ${ty1.toFixed(1)} C ${tx1.toFixed(1)} ${pmy.toFixed(1)}, ${px2.toFixed(1)} ${pmy.toFixed(1)}, ${px2.toFixed(1)} ${py2.toFixed(1)}`,
            });
          }
        }
      }

      setMobileEdges(nextMobileEdges);
    }
  }, [activeDomain, mobileActiveTool]);

  useLayoutEffect(() => {
    computeEdges();
  }, [computeEdges, locale]);

  useEffect(() => {
    const frame = frameRef.current;
    const mFrame = mobileFrameRef.current;
    if (!frame && !mFrame) return;

    const ro = new ResizeObserver(computeEdges);
    if (frame) ro.observe(frame);
    if (mFrame) ro.observe(mFrame);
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
      const tNode = activeDomain.tools.find((item) => item.id === activeToolId);
      return Boolean(tNode?.projects.includes(project.id));
    }
    return false;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>): void => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
    touchStartY.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>): void => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const endY = e.changedTouches[0]?.clientY ?? touchStartY.current;
    const dx = endX - touchStartX.current;
    const dy = endY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    const isRtl = document.documentElement.dir === "rtl";
    const goNext = isRtl ? dx > 0 : dx < 0;
    selectDomain(selectedIdx + (goNext ? 1 : -1));
  };

  const ActiveDomainIcon = activeDomain.Icon;
  const activeStamp = `${String(selectedIdx + 1).padStart(2, "0")} / ${String(STACK_DOMAINS.length).padStart(2, "0")}`;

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

      {/* MOBILE (< md): 90-Degree Rotated Top-to-Bottom SVG Trace + Swipeable 01/05 Domain Deck */}
      <div
        ref={mobileFrameRef}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative overflow-hidden rounded-xl border border-border bg-surface-elevated/65 p-4 shadow-sm dark:bg-surface/50 md:hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        />

        {/* Vertical Cubic Bezier Trace Overlay */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          {mobileEdges.map((edge) => {
            const active =
              edge.kind === "tool-project" ||
              edge.toolId === mobileActiveTool?.id;

            return (
              <path
                key={edge.key}
                d={edge.d}
                fill="none"
                stroke={
                  active
                    ? accentCss
                    : isDay
                      ? "hsl(var(--muted-foreground))"
                      : "hsl(var(--border))"
                }
                strokeWidth={active ? 1.8 : 1}
                strokeOpacity={active ? 0.9 : isDay ? 0.25 : 0.45}
                className={
                  prefersReducedMotion
                    ? undefined
                    : "transition-[stroke,stroke-opacity,stroke-width] duration-200"
                }
              />
            );
          })}
        </svg>

        <div className="relative z-20 flex flex-col">
          {/* Tier 1: Swipeable Domain Deck Header */}
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => selectDomain(selectedIdx - 1)}
              aria-label={t("stackSection.prevDomain")}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-elevated text-muted-foreground shadow-sm transition-colors hover:text-foreground"
            >
              <ChevronLeft
                className="h-4 w-4 rtl:-scale-x-100"
                strokeWidth={1.85}
                aria-hidden="true"
              />
            </button>

            <div
              ref={mobileDomainRef}
              className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-1.5 shadow-sm"
              style={{ borderColor: accentCss, backgroundColor: accentTintCss }}
            >
              <ActiveDomainIcon
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: accentCss }}
                strokeWidth={1.9}
                aria-hidden="true"
              />
              <span className="truncate font-mono text-[11px] font-semibold text-foreground">
                {t(`stackSection.shelves.${activeDomain.id}.title`)}
              </span>
              <span
                className="shrink-0 font-mono text-[10px] tabular-nums opacity-85"
                style={{ color: accentCss }}
              >
                {activeStamp}
              </span>
            </div>

            <button
              type="button"
              onClick={() => selectDomain(selectedIdx + 1)}
              aria-label={t("stackSection.nextDomain")}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-elevated text-muted-foreground shadow-sm transition-colors hover:text-foreground"
            >
              <ChevronRight
                className="h-4 w-4 rtl:-scale-x-100"
                strokeWidth={1.85}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* 5-segment tappable deck indicator */}
          <div
            role="tablist"
            aria-label={t("home.stackHeading")}
            className="mx-auto mt-2.5 flex w-36 items-center gap-1.5"
          >
            {STACK_DOMAINS.map((domain, idx) => {
              const isSelected = idx === selectedIdx;
              return (
                <button
                  key={domain.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={t(`stackSection.shelves.${domain.id}.title`)}
                  onClick={() => selectDomain(idx)}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-all",
                    isSelected ? "opacity-100" : "bg-border opacity-60"
                  )}
                  style={isSelected ? { backgroundColor: accentCss } : undefined}
                />
              );
            })}
          </div>

          {/* Tier 2: Centered Tool Nodes */}
          <div className="mt-7 flex flex-wrap justify-center gap-1.5">
            {activeDomain.tools.map((tool) => {
              const Icon = tool.Icon;
              const active = mobileActiveTool?.id === tool.id;
              return (
                <button
                  key={tool.id}
                  ref={(el) => {
                    mobileToolRefs.current[tool.id] = el;
                  }}
                  type="button"
                  onClick={() => setSelectedTool(tool.id)}
                  aria-pressed={active}
                  className={cn(
                    "relative z-20 inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 shadow-sm transition-all",
                    active
                      ? "bg-surface-elevated font-semibold text-foreground"
                      : "border-border bg-surface-elevated/95 text-foreground/80 dark:bg-surface-elevated/85"
                  )}
                  style={
                    active
                      ? { borderColor: accentCss, backgroundColor: accentTintCss }
                      : undefined
                  }
                >
                  <Icon
                    className="h-3 w-3 shrink-0"
                    style={active ? { color: accentCss } : undefined}
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[10.5px]">{tool.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tier 3: Connected Shipped Proof Cards */}
          <div className="mt-8 space-y-2">
            <div className="flex items-center justify-between px-0.5">
              <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {mobileActiveTool?.label}
              </span>
              <span
                className="font-mono text-[10px] tabular-nums"
                style={{ color: accentCss }}
              >
                {t("stackSection.connectedCount", {
                  count: mobileProjects.length,
                })}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {mobileProjects.map((project) => (
                <Link
                  key={project.id}
                  ref={(el) => {
                    mobileProjectRefs.current[project.id] = el;
                  }}
                  href={project.href}
                  className="relative z-20 flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-elevated/95 p-2 shadow-sm transition-colors hover:border-foreground/30 dark:bg-surface-elevated/85"
                  style={{ borderColor: accentCss }}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-surface p-0.5">
                      <img
                        src={project.logo}
                        alt=""
                        aria-hidden="true"
                        width={18}
                        height={18}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-serif text-xs font-medium text-foreground">
                        {project.title}
                      </p>
                      <p className="truncate font-mono text-[9.5px] text-muted-foreground">
                        {project.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight
                    className="h-3 w-3 shrink-0 text-muted-foreground rtl:-scale-x-100"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* DESKTOP (md+): Wide 3-Column Connected Graph on Dot-Grid Canvas */}
      <div
        ref={frameRef}
        className="relative hidden overflow-hidden rounded-xl border border-border bg-surface-elevated/65 p-6 shadow-sm dark:bg-surface/50 md:block lg:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 dark:opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />

        {/* Live SVG Cubic Bezier Trace Overlay */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          {edges.map((edge) => {
            const toolMatch = activeDomain.tools.find(
              (item) => item.id === edge.toolId
            );
            const active =
              edge.kind === "domain-tool"
                ? activeToolId !== null
                  ? edge.toolId === activeToolId
                  : activeProjectId !== null
                    ? Boolean(toolMatch?.projects.includes(activeProjectId))
                    : true
                : (activeToolId !== null && edge.toolId === activeToolId) ||
                  (activeProjectId !== null && edge.projectId === activeProjectId);

            const dimmed = hasFilter && !active;

            return (
              <path
                key={edge.key}
                d={edge.d}
                fill="none"
                stroke={
                  active
                    ? accentCss
                    : isDay
                      ? "hsl(var(--muted-foreground))"
                      : "hsl(var(--border))"
                }
                strokeWidth={active ? 1.85 : 1.05}
                strokeOpacity={
                  active ? 0.92 : dimmed ? (isDay ? 0.12 : 0.14) : isDay ? 0.32 : 0.65
                }
                className={
                  prefersReducedMotion
                    ? undefined
                    : "transition-[stroke,stroke-opacity,stroke-width] duration-200"
                }
              />
            );
          })}
        </svg>

        {/* 3 Columns: Stack Categories -> Technologies -> Shipped Proof */}
        <div className="relative z-20 grid grid-cols-12 items-center gap-4">
          {/* Column 1: Stack Categories */}
          <div className="col-span-3 space-y-2.5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {t("home.stackHeading")}
            </p>
            <div className="space-y-1.5">
              {STACK_DOMAINS.map((domain, idx) => {
                const isSelected = idx === selectedIdx;
                const DomainIcon = domain.Icon;
                const hsl = isDay ? domain.accentLight : domain.accentDark;
                const colorCss = `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`;
                const tintCss = `hsla(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%, ${isDay ? 0.11 : 0.15})`;
                const stamp = String(idx + 1).padStart(2, "0");

                return (
                  <button
                    key={domain.id}
                    ref={(el) => {
                      domainRefs.current[domain.id] = el;
                    }}
                    type="button"
                    onClick={() => selectDomain(idx)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left shadow-sm transition-all duration-150 rtl:text-right",
                      isSelected
                        ? "bg-surface-elevated font-semibold text-foreground"
                        : "border-border bg-surface-elevated/90 text-muted-foreground hover:border-foreground/25 hover:text-foreground dark:bg-surface-elevated/60"
                    )}
                    style={
                      isSelected
                        ? { borderColor: colorCss, backgroundColor: tintCss }
                        : undefined
                    }
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <DomainIcon
                        className="h-3.5 w-3.5 shrink-0"
                        style={isSelected ? { color: colorCss } : undefined}
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                      <span className="truncate font-mono text-[11px]">
                        {t(`stackSection.shelves.${domain.id}.title`)}
                      </span>
                    </span>
                    <span
                      className="font-mono text-[10px] tabular-nums opacity-75"
                      style={isSelected ? { color: colorCss } : undefined}
                    >
                      {stamp}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="col-span-1" />

          {/* Column 2: Technologies in Selected Stack */}
          <div className="col-span-3 space-y-2.5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {t(`stackSection.shelves.${activeDomain.id}.title`)} ·{" "}
              {activeDomain.tools.length}
            </p>
            <div className="space-y-1.5">
              {activeDomain.tools.map((tool) => {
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
                      "group flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left shadow-sm transition-all duration-150 rtl:text-right",
                      active
                        ? "bg-surface-elevated"
                        : "border-border bg-surface-elevated/95 hover:border-foreground/25 dark:bg-surface-elevated/75",
                      dimmed && "opacity-40"
                    )}
                    style={
                      active
                        ? { borderColor: accentCss, backgroundColor: accentTintCss }
                        : undefined
                    }
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon
                        className="h-3.5 w-3.5 shrink-0 transition-colors"
                        style={active ? { color: accentCss } : undefined}
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                      <span className="truncate font-mono text-[11px] font-medium text-foreground">
                        {tool.label}
                      </span>
                    </span>

                    <span
                      className={cn(
                        "font-mono text-[10px] tabular-nums",
                        active ? "text-foreground/85" : "text-muted-foreground"
                      )}
                    >
                      {tool.projects.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="col-span-2" />

          {/* Column 3: Shipped Projects */}
          <div className="col-span-3 space-y-2.5">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {t("stackSection.projectsHeading")} · {PROJECTS.length}
            </p>
            <div className="space-y-1.5">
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
                      "group flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 shadow-sm transition-all duration-150",
                      active
                        ? "bg-surface-elevated"
                        : "border-border bg-surface-elevated/95 hover:border-foreground/25 dark:bg-surface-elevated/75",
                      dimmed && "opacity-40"
                    )}
                    style={
                      active
                        ? { borderColor: accentCss, backgroundColor: accentTintCss }
                        : undefined
                    }
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-surface p-1">
                        <img
                          src={project.logo}
                          alt=""
                          aria-hidden="true"
                          width={20}
                          height={20}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-serif text-sm font-medium tracking-tight text-foreground">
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
