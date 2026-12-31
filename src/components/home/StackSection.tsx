"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Atom,
  Binary,
  Box,
  Braces,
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
    accentLight: [211, 68, 44],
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
    accentLight: [176, 48, 38],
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
    accentLight: [30, 68, 48],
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
    accentLight: [224, 52, 48],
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
    accentLight: [28, 74, 48],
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
  domainId?: ShelfId;
  toolId: string;
  projectId?: ProjectKey;
  d: string;
}

/**
 * 3-Column Connected Dependency Graph:
 * Column 1: Stack Categories (Frontend, Backend & Data, Design & UI, Infra & Tools, Languages & CS)
 * Column 2: Technologies inside the active Stack Category
 * Column 3: Shipped Projects from the CV
 * Live SVG cubic Bezier traces flow from Column 1 -> Column 2 -> Column 3.
 */
export function StackSection(): React.ReactElement {
  const { t, locale } = useI18n();
  const { activeScene } = useAtmosphere();
  const isDay = activeScene === "day";
  const prefersReducedMotion = useReducedMotion();

  const frameRef = useRef<HTMLDivElement>(null);
  const domainRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const toolRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const projectRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);
  const [hoveredProject, setHoveredProject] = useState<ProjectKey | null>(null);
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [edges, setEdges] = useState<EdgeCoord[]>([]);

  const activeDomain = STACK_DOMAINS[selectedIdx] ?? STACK_DOMAINS[0];
  const activeAccent = isDay
    ? activeDomain.accentLight
    : activeDomain.accentDark;
  const accentCss = `hsl(${activeAccent[0]}, ${activeAccent[1]}%, ${activeAccent[2]}%)`;

  const activeToolId = hoveredTool ?? (hoveredProject ? null : selectedTool);
  const activeProjectId = hoveredProject;

  const selectDomain = useCallback((idx: number): void => {
    setSelectedIdx(idx);
    setHoveredTool(null);
    setSelectedTool(null);
  }, []);

  const computeEdges = useCallback((): void => {
    const frame = frameRef.current;
    if (!frame) return;

    const frameRect = frame.getBoundingClientRect();
    const isRtl = document.documentElement.dir === "rtl";
    const nextEdges: EdgeCoord[] = [];

    const dEl = domainRefs.current[activeDomain.id];
    const dRect = dEl?.getBoundingClientRect();

    for (const tool of activeDomain.tools) {
      const tEl = toolRefs.current[tool.id];
      if (!tEl) continue;
      const tRect = tEl.getBoundingClientRect();

      // Column 1 (Active Stack Category) -> Column 2 (Technology)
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
          domainId: activeDomain.id,
          toolId: tool.id,
          d: `M ${dx1.toFixed(1)} ${dy1.toFixed(1)} C ${dmx.toFixed(1)} ${dy1.toFixed(1)}, ${dmx.toFixed(1)} ${ty2.toFixed(1)}, ${tx2.toFixed(1)} ${ty2.toFixed(1)}`,
        });
      }

      // Column 2 (Technology) -> Column 3 (Shipped Project)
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
  }, [activeDomain]);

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
      const tNode = activeDomain.tools.find((item) => item.id === activeToolId);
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

      {/* Wide 3-Column Connected Graph on Dot-Grid Canvas */}
      <div
        ref={frameRef}
        className="relative overflow-hidden rounded-xl border border-border bg-surface/50 p-4 sm:p-6 lg:p-7"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            backgroundImage:
              "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />

        {/* Live SVG Cubic Bezier Trace Overlay (Stack -> Technologies -> Projects) */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 hidden h-full w-full md:block"
        >
          {edges.map((edge) => {
            const toolMatch = activeDomain.tools.find((item) => item.id === edge.toolId);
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
                stroke={active ? accentCss : "hsl(var(--border))"}
                strokeWidth={active ? 1.65 : 1}
                strokeOpacity={active ? 0.88 : dimmed ? 0.12 : 0.55}
                className={
                  prefersReducedMotion
                    ? undefined
                    : "transition-[stroke,stroke-opacity,stroke-width] duration-200"
                }
              />
            );
          })}
        </svg>

        {/* 3 Columns inside the Graph: Stack Categories -> Technologies -> Shipped Proof */}
        <div className="relative z-20 grid grid-cols-1 gap-7 md:grid-cols-12 md:items-center md:gap-4">
          {/* Column 1: Stack Categories */}
          <div className="space-y-2.5 md:col-span-3">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {t("home.stackHeading")}
            </p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3 md:grid-cols-1">
              {STACK_DOMAINS.map((domain, idx) => {
                const isSelected = idx === selectedIdx;
                const DomainIcon = domain.Icon;
                const hsl = isDay ? domain.accentLight : domain.accentDark;
                const colorCss = `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`;
                const tintCss = `hsla(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%, ${isDay ? 0.1 : 0.14})`;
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
                      "flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-all duration-150 rtl:text-right",
                      isSelected
                        ? "bg-surface-elevated font-semibold text-foreground shadow-sm"
                        : "border-border/80 bg-surface-elevated/60 text-muted-foreground hover:border-foreground/25 hover:text-foreground"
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
                      className="font-mono text-[10px] tabular-nums opacity-70"
                      style={isSelected ? { color: colorCss } : undefined}
                    >
                      {stamp}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="hidden md:col-span-1 md:block" />

          {/* Column 2: Technologies in Selected Stack */}
          <div className="space-y-2.5 md:col-span-3">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {t(`stackSection.shelves.${activeDomain.id}.title`)} ·{" "}
              {activeDomain.tools.length}
            </p>
            <div className="grid grid-cols-2 gap-1.5 md:grid-cols-1">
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
                      "group flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-all duration-150 rtl:text-right",
                      active
                        ? "bg-surface-elevated shadow-sm"
                        : "border-border/80 bg-surface-elevated/75 hover:border-foreground/25 hover:bg-surface-elevated",
                      dimmed && "opacity-40"
                    )}
                    style={active ? { borderColor: accentCss } : undefined}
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
                        "hidden font-mono text-[10px] tabular-nums sm:inline",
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

          <div className="hidden md:col-span-2 md:block" />

          {/* Column 3: Shipped Projects */}
          <div className="space-y-2.5 md:col-span-3">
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
                      "group flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 transition-all duration-150",
                      active
                        ? "bg-surface-elevated shadow-sm"
                        : "border-border/80 bg-surface-elevated/75 hover:border-foreground/25 hover:bg-surface-elevated",
                      dimmed && "opacity-40"
                    )}
                    style={active ? { borderColor: accentCss } : undefined}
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
