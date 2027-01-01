"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Briefcase,
  GitBranch,
  Globe,
  Layout,
  Palette,
  Puzzle,
  Server,
  Terminal,
  Trophy,
  X,
  type LucideIcon,
} from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { dispatchCatCommand } from "@/hooks/useCatSettings";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useAtmosphere } from "@/hooks/useAtmosphere";
import { getAtmospherePalette } from "@/lib/atmosphere-palette";
import { cn } from "@/lib/cn";

type OrbitId =
  | "frontend"
  | "backend"
  | "uiux"
  | "git"
  | "devops"
  | "tooling"
  | "award"
  | "experience"
  | "languages";

interface OrbitSpec {
  id: OrbitId;
  tiltX: number;
  tiltZ: number;
  rx: number;
  ry: number;
  speed: number;
  phase: number;
  tone: "accent" | "warm";
  Icon: LucideIcon;
}

const STEP = (Math.PI * 2) / 9;

const ORBITS: OrbitSpec[] = [
  {
    id: "frontend",
    tiltX: 0.86,
    tiltZ: -0.28,
    rx: 152,
    ry: 132,
    speed: 0.16,
    phase: 0 * STEP,
    tone: "accent",
    Icon: Layout,
  },
  {
    id: "experience",
    tiltX: 0.94,
    tiltZ: 0.18,
    rx: 168,
    ry: 146,
    speed: 0.15,
    phase: 1 * STEP,
    tone: "warm",
    Icon: Briefcase,
  },
  {
    id: "backend",
    tiltX: 0.82,
    tiltZ: 0.36,
    rx: 158,
    ry: 138,
    speed: 0.16,
    phase: 2 * STEP,
    tone: "accent",
    Icon: Server,
  },
  {
    id: "award",
    tiltX: 1.0,
    tiltZ: -0.14,
    rx: 176,
    ry: 154,
    speed: 0.14,
    phase: 3 * STEP,
    tone: "warm",
    Icon: Trophy,
  },
  {
    id: "uiux",
    tiltX: 0.78,
    tiltZ: -0.44,
    rx: 146,
    ry: 128,
    speed: 0.17,
    phase: 4 * STEP,
    tone: "warm",
    Icon: Palette,
  },
  {
    id: "git",
    tiltX: 0.98,
    tiltZ: 0.12,
    rx: 170,
    ry: 148,
    speed: 0.15,
    phase: 5 * STEP,
    tone: "accent",
    Icon: GitBranch,
  },
  {
    id: "languages",
    tiltX: 0.88,
    tiltZ: -0.34,
    rx: 160,
    ry: 140,
    speed: 0.16,
    phase: 6 * STEP,
    tone: "accent",
    Icon: Globe,
  },
  {
    id: "devops",
    tiltX: 0.92,
    tiltZ: 0.46,
    rx: 156,
    ry: 136,
    speed: 0.16,
    phase: 7 * STEP,
    tone: "accent",
    Icon: Terminal,
  },
  {
    id: "tooling",
    tiltX: 0.84,
    tiltZ: -0.08,
    rx: 148,
    ry: 130,
    speed: 0.17,
    phase: 8 * STEP,
    tone: "warm",
    Icon: Puzzle,
  },
];

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

interface RenderFace {
  pts: ProjectedPoint[];
  z: number;
  fill: string;
  stroke?: string;
  lineWidth?: number;
  kind: "poly" | "line" | "dot";
  radius?: number;
}

function rotateX(p: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
}

function rotateY(p: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
}

function rotateZ(p: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c, z: p.z };
}

function project(p: Vec3, cx: number, cy: number, fov: number, zoom: number): ProjectedPoint {
  const scale = fov / Math.max(120, fov - p.z);
  return {
    x: cx + p.x * scale * zoom,
    y: cy + p.y * scale * zoom,
    z: p.z,
    scale: scale * zoom,
  };
}

function orbitPoint(spec: OrbitSpec, theta: number): Vec3 {
  const local: Vec3 = {
    x: Math.cos(theta) * spec.rx,
    y: 0,
    z: Math.sin(theta) * spec.ry,
  };
  return rotateZ(rotateX(local, spec.tiltX), spec.tiltZ);
}

function parseHslVar(raw: string, fallback: [number, number, number]): [number, number, number] {
  const parts = raw.trim().split(/[\s,/%]+/).filter(Boolean).map(Number);
  if (parts.length >= 3 && parts.every((n) => !Number.isNaN(n))) {
    return [parts[0], parts[1], parts[2]];
  }
  return fallback;
}

function hslStr(h: number, s: number, l: number, a = 1): string {
  return a >= 1
    ? `hsl(${h.toFixed(1)}, ${s.toFixed(1)}%, ${l.toFixed(1)}%)`
    : `hsla(${h.toFixed(1)}, ${s.toFixed(1)}%, ${l.toFixed(1)}%, ${a.toFixed(3)})`;
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Interactive 3D parametric flower with drag-to-orbit camera, flower bloom pulse,
 * clamped solar-system orbits, dotted orbital rings, and tapering comet trails.
 */
export function FlowerOrbitStage(): React.ReactElement {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const { activeScene, activeWeather } = useAtmosphere();
  const isDay = activeScene === "day";
  const palette = getAtmospherePalette(activeScene, activeWeather);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [hoveredId, setHoveredId] = useState<OrbitId | null>(null);
  const [selectedId, setSelectedId] = useState<OrbitId | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [flowerQuip, setFlowerQuip] = useState<{
    text: string;
    tone: "accent" | "warm";
  } | null>(null);

  const pokeCountRef = useRef<number>(0);
  const pokeResetTimerRef = useRef<number | null>(null);
  const quipHideTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pokeResetTimerRef.current !== null) {
        window.clearTimeout(pokeResetTimerRef.current);
      }
      if (quipHideTimerRef.current !== null) {
        window.clearTimeout(quipHideTimerRef.current);
      }
    };
  }, []);

  const activeOrbitId = hoveredId ?? selectedId;
  const activeOrbitRef = useRef<OrbitId | null>(null);
  activeOrbitRef.current = activeOrbitId;

  const selectedRef = useRef<OrbitId | null>(null);
  selectedRef.current = selectedId;

  const isHoveringAnyRef = useRef<boolean>(false);
  isHoveringAnyRef.current = hoveredId !== null;

  // Drag-to-orbit & bloom pulse refs (zero React re-renders during drag/animation)
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: number;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    moved: 0,
  });

  const camRef = useRef<{
    yaw: number;
    pitch: number;
    velYaw: number;
    velPitch: number;
    bloomPulse: number;
  }>({
    yaw: 0,
    pitch: 0,
    velYaw: 0,
    velPitch: 0,
    bloomPulse: 0,
  });

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>): void => {
      // Ignore clicks on interactive pills or the bottom detail card
      if ((e.target as HTMLElement).closest("button")) return;
      if (prefersReducedMotion) return;

      dragStateRef.current = {
        active: true,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        moved: 0,
      };
      camRef.current.velYaw = 0;
      camRef.current.velPitch = 0;
      setIsDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [prefersReducedMotion]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>): void => {
      const ds = dragStateRef.current;
      if (!ds.active || ds.pointerId !== e.pointerId) return;

      const dx = e.clientX - ds.lastX;
      const dy = e.clientY - ds.lastY;
      ds.lastX = e.clientX;
      ds.lastY = e.clientY;
      ds.moved += Math.hypot(dx, dy);

      const dYaw = dx * 0.0085;
      const dPitch = dy * 0.0065;
      camRef.current.yaw += dYaw;
      camRef.current.pitch = clamp(camRef.current.pitch + dPitch, -0.32, 0.32);
      camRef.current.velYaw = dYaw;
      camRef.current.velPitch = dPitch;
    },
    []
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>): void => {
      const ds = dragStateRef.current;
      if (!ds.active || ds.pointerId !== e.pointerId) return;
      ds.active = false;
      setIsDragging(false);

      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      // Quick tap on the flower/stage triggers a gentle bloom pulse & escalating Easter egg
      if (ds.moved < 6) {
        const nextCount = pokeCountRef.current + 1;
        pokeCountRef.current = nextCount;

        if (pokeResetTimerRef.current !== null) {
          window.clearTimeout(pokeResetTimerRef.current);
        }
        pokeResetTimerRef.current = window.setTimeout(() => {
          pokeCountRef.current = 0;
        }, 60000);

        camRef.current.bloomPulse = nextCount === 9 ? 1.8 : 1;

        const keyMap: Record<number, { key: string; tone: "accent" | "warm" }> = {
          3: { key: "about.flowerEasterEgg.c3", tone: "accent" },
          5: { key: "about.flowerEasterEgg.c5", tone: "accent" },
          7: { key: "about.flowerEasterEgg.c7", tone: "warm" },
          9: { key: "about.flowerEasterEgg.c9", tone: "warm" },
          11: { key: "about.flowerEasterEgg.c11", tone: "accent" },
          13: { key: "about.flowerEasterEgg.c13", tone: "warm" },
          15: { key: "about.flowerEasterEgg.c15", tone: "accent" },
          17: { key: "about.flowerEasterEgg.c17", tone: "warm" },
          19: { key: "about.flowerEasterEgg.c19", tone: "accent" },
        };

        if (nextCount === 13) {
          dispatchCatCommand({ type: "FLOWER_SNITCH" });
        }

        const entry =
          nextCount > 19 && nextCount % 2 === 1
            ? keyMap[19]
            : keyMap[nextCount];

        if (entry) {
          setFlowerQuip({ text: t(entry.key), tone: entry.tone });
          if (quipHideTimerRef.current !== null) {
            window.clearTimeout(quipHideTimerRef.current);
          }
          quipHideTimerRef.current = window.setTimeout(() => {
            setFlowerQuip(null);
          }, 3600);
        }
      }
    },
    [t]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = stage.clientWidth;
    let height = stage.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = (): void => {
      if (!stage || !canvas) return;
      width = stage.clientWidth;
      height = stage.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    const readTokens = () => {
      const style = getComputedStyle(document.documentElement);
      const accent = parseHslVar(style.getPropertyValue("--accent"), isDay ? [211, 65, 42] : [214, 82, 68]);
      const warm = parseHslVar(style.getPropertyValue("--warm"), isDay ? [26, 70, 52] : [38, 78, 65]);
      const fg = parseHslVar(style.getPropertyValue("--foreground"), isDay ? [222, 28, 12] : [220, 20, 94]);
      const muted = parseHslVar(style.getPropertyValue("--muted-foreground"), isDay ? [220, 12, 40] : [220, 14, 64]);
      const border = parseHslVar(style.getPropertyValue("--border"), isDay ? [36, 16, 84] : [226, 22, 20]);
      return { accent, warm, fg, muted, border };
    };

    let tokens = readTokens();
    const observer = new MutationObserver(() => {
      tokens = readTokens();
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    let simTime = 0;
    let lastNow = performance.now();
    let rafId = 0;

    const renderFrame = (now: number): void => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      const cam = camRef.current;

      if (!prefersReducedMotion) {
        // Pause orbits when a node is selected, slow when hovered
        const speedMult = selectedRef.current
          ? 0.08
          : isHoveringAnyRef.current
            ? 0.25
            : 1;
        simTime += dt * speedMult;

        // Apply drag inertia when not actively dragging
        if (!dragStateRef.current.active) {
          cam.yaw += cam.velYaw;
          cam.pitch = clamp(cam.pitch + cam.velPitch, -0.32, 0.32);
          cam.velYaw *= 0.92;
          cam.velPitch *= 0.92;
        }

        // Smoothly bring selected node to the front (+z) if one is selected
        if (selectedRef.current && !dragStateRef.current.active) {
          const selSpec = ORBITS.find((o) => o.id === selectedRef.current);
          if (selSpec) {
            const theta = selSpec.phase + simTime * selSpec.speed;
            const rawPt = orbitPoint(selSpec, theta);
            const curPt = rotateY(rawPt, cam.yaw + simTime * 0.12);
            // Gently nudge yaw toward bringing curPt.z positive & curPt.x near center
            const targetDelta = Math.atan2(-curPt.x, Math.max(10, curPt.z));
            cam.yaw += targetDelta * 0.07;
          }
        }

        // Decay bloom pulse
        if (cam.bloomPulse > 0.001) {
          cam.bloomPulse *= Math.pow(0.08, dt);
        } else {
          cam.bloomPulse = 0;
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.44;
      const zoom = Math.min(width / 430, height / 430, 1.12);
      const fov = 520;

      const camRx = -0.34 + Math.sin(simTime * 0.35) * 0.04 + cam.pitch;
      const camRy = simTime * 0.12 + cam.yaw;

      const transform = (p: Vec3): Vec3 => rotateX(rotateY(p, camRy), camRx);

      // Directional light from upper-left-front
      const lightDir: Vec3 = { x: -0.52, y: -0.68, z: 0.52 };
      const lightLen = Math.hypot(lightDir.x, lightDir.y, lightDir.z);
      lightDir.x /= lightLen;
      lightDir.y /= lightLen;
      lightDir.z /= lightLen;

      const faces: RenderFace[] = [];

      // 0. Expanding bloom pulse ripple ring when tapped
      if (cam.bloomPulse > 0.01) {
        const progress = Math.max(0, Math.min(1, 1 - cam.bloomPulse));
        const rippleR = Math.max(1, (24 + progress * 110) * zoom);
        ctx.beginPath();
        ctx.arc(cx, cy, rippleR, 0, Math.PI * 2);
        ctx.strokeStyle = hslStr(
          tokens.warm[0],
          tokens.warm[1],
          tokens.warm[2],
          Math.min(1, cam.bloomPulse) * 0.42
        );
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // 1. 3D Curved Stem
      const stemPts: Vec3[] = [];
      const stemSegs = 9;
      for (let i = 0; i <= stemSegs; i++) {
        const u = i / stemSegs;
        const raw: Vec3 = {
          x: Math.sin(u * Math.PI * 1.1) * 5.5,
          y: 16 + u * 96,
          z: -Math.sin(u * Math.PI * 0.9) * 6,
        };
        stemPts.push(transform(raw));
      }
      for (let i = 0; i < stemSegs; i++) {
        const a = project(stemPts[i], cx, cy, fov, zoom);
        const b = project(stemPts[i + 1], cx, cy, fov, zoom);
        const stemColor = isDay
          ? hslStr(148, 26, 38 - (i / stemSegs) * 6)
          : hslStr(182, 30, 34 - (i / stemSegs) * 6);
        faces.push({
          kind: "line",
          pts: [a, b],
          z: (stemPts[i].z + stemPts[i + 1].z) * 0.5,
          fill: stemColor,
          lineWidth: Math.max(2.2, (4.2 - (i / stemSegs) * 1.1) * zoom),
        });
      }

      // 2. Sculpted 3D Leaves on the stem
      const addLeaf = (
        anchorY: number,
        yaw: number,
        pitch: number,
        len: number,
        maxW: number
      ): void => {
        const uSteps = 5;
        const vSteps = 2;
        const grid: Vec3[][] = [];
        for (let iu = 0; iu <= uSteps; iu++) {
          const u = iu / uSteps;
          const row: Vec3[] = [];
          const w = Math.sin(Math.pow(u, 0.7) * Math.PI) * maxW;
          for (let iv = 0; iv <= vSteps; iv++) {
            const v = (iv / vSteps) * 2 - 1;
            const local: Vec3 = {
              x: v * w,
              y: -Math.sin(u * Math.PI * 0.85) * 7 + Math.abs(v) * 2.5,
              z: u * len,
            };
            const tilted = rotateY(rotateX(local, pitch), yaw);
            row.push(
              transform({
                x: tilted.x + 2,
                y: tilted.y + anchorY,
                z: tilted.z - 2,
              })
            );
          }
          grid.push(row);
        }
        for (let iu = 0; iu < uSteps; iu++) {
          const uMid = (iu + 0.5) / uSteps;
          for (let iv = 0; iv < vSteps; iv++) {
            const p0 = grid[iu][iv];
            const p1 = grid[iu][iv + 1];
            const p2 = grid[iu + 1][iv + 1];
            const p3 = grid[iu + 1][iv];
            const d1 = { x: p2.x - p0.x, y: p2.y - p0.y, z: p2.z - p0.z };
            const d2 = { x: p3.x - p1.x, y: p3.y - p1.y, z: p3.z - p1.z };
            const nx = d1.y * d2.z - d1.z * d2.y;
            const ny = d1.z * d2.x - d1.x * d2.z;
            const nz = d1.x * d2.y - d1.y * d2.x;
            const nLen = Math.hypot(nx, ny, nz) || 1;
            const ndotl = (nx * lightDir.x + ny * lightDir.y + nz * lightDir.z) / nLen;
            const shade = 0.48 + 0.52 * Math.max(0, Math.abs(ndotl));

            const leafH = isDay ? 148 : 184;
            const leafS = isDay ? 28 : 34;
            const leafL = isDay ? mix(28, 52, shade * (0.7 + uMid * 0.3)) : mix(22, 46, shade * (0.7 + uMid * 0.3));
            const col = hslStr(leafH, leafS, leafL);

            faces.push({
              kind: "poly",
              pts: [
                project(p0, cx, cy, fov, zoom),
                project(p1, cx, cy, fov, zoom),
                project(p2, cx, cy, fov, zoom),
                project(p3, cx, cy, fov, zoom),
              ],
              z: (p0.z + p1.z + p2.z + p3.z) * 0.25,
              fill: col,
              stroke: col,
            });
          }
        }
      };

      addLeaf(60, -0.95, 0.38, 40, 13);
      addLeaf(84, 1.15, 0.44, 34, 11);

      // 3. Parametric 3D Petals (with subtle bloom pulse expansion)
      const pulseBoost = Math.sin(cam.bloomPulse * Math.PI) * 0.14;

      const addPetalRing = (
        count: number,
        angleOffset: number,
        petalLen: number,
        maxWidth: number,
        liftAngle: number,
        cupDepth: number,
        yBase: number,
        isInner: boolean
      ): void => {
        const uSteps = 6;
        const vSteps = 4;
        const effLen = petalLen * (1 + pulseBoost);
        const effLift = Math.max(0.18, liftAngle - pulseBoost * 0.55);

        for (let pIdx = 0; pIdx < count; pIdx++) {
          const yaw = angleOffset + (pIdx / count) * Math.PI * 2;
          const waveOffset = pIdx * 1.3;
          const grid: Vec3[][] = [];

          for (let iu = 0; iu <= uSteps; iu++) {
            const u = iu / uSteps;
            const row: Vec3[] = [];
            const w = Math.sin(Math.pow(u, 0.72) * Math.PI) * maxWidth;
            const archY =
              -Math.sin(u * Math.PI * 0.72) * effLen * effLift +
              Math.pow(u, 2.4) * effLen * 0.16;
            const radial = 7 + u * effLen;

            for (let iv = 0; iv <= vSteps; iv++) {
              const v = (iv / vSteps) * 2 - 1;
              const cup = (1 - v * v) * cupDepth * Math.sin(u * Math.PI);
              const organicWave = Math.sin(u * Math.PI * 2 + waveOffset) * 1.1 * u;

              const local: Vec3 = {
                x: v * w,
                y: yBase + archY + cup + organicWave,
                z: radial,
              };
              row.push(transform(rotateY(local, yaw)));
            }
            grid.push(row);
          }

          for (let iu = 0; iu < uSteps; iu++) {
            const uMid = (iu + 0.5) / uSteps;
            for (let iv = 0; iv < vSteps; iv++) {
              const p0 = grid[iu][iv];
              const p1 = grid[iu][iv + 1];
              const p2 = grid[iu + 1][iv + 1];
              const p3 = grid[iu + 1][iv];

              const d1 = { x: p2.x - p0.x, y: p2.y - p0.y, z: p2.z - p0.z };
              const d2 = { x: p3.x - p1.x, y: p3.y - p1.y, z: p3.z - p1.z };
              const nx = d1.y * d2.z - d1.z * d2.y;
              const ny = d1.z * d2.x - d1.x * d2.z;
              const nz = d1.x * d2.y - d1.y * d2.x;
              const nLen = Math.hypot(nx, ny, nz) || 1;
              const ndotl = (nx * lightDir.x + ny * lightDir.y + nz * lightDir.z) / nLen;
              const nzAbs = Math.abs(nz) / nLen;

              const diffuse = 0.42 + 0.58 * Math.max(0, ndotl) + 0.22 * Math.max(0, -ndotl);
              const rim = Math.pow(1 - nzAbs, 2) * 0.26;
              const ao = 0.72 + 0.28 * uMid;
              const lit = Math.min(1, diffuse * ao + rim);

              let h: number;
              let s: number;
              let l: number;

              if (isDay) {
                const baseH = tokens.warm[0];
                h = mix(baseH + 4, 38, uMid * 0.75);
                s = mix(62, isInner ? 44 : 30, uMid);
                l = mix(isInner ? 68 : 64, 96, lit * (0.55 + uMid * 0.45));
              } else {
                const baseH = tokens.accent[0];
                h = mix(baseH + 10, baseH - 4, uMid);
                s = mix(52, isInner ? 64 : 56, lit);
                l = mix(isInner ? 28 : 22, 82, Math.pow(lit, 1.15) * (0.45 + uMid * 0.55));
              }

              const col = hslStr(h, s, l);
              faces.push({
                kind: "poly",
                pts: [
                  project(p0, cx, cy, fov, zoom),
                  project(p1, cx, cy, fov, zoom),
                  project(p2, cx, cy, fov, zoom),
                  project(p3, cx, cy, fov, zoom),
                ],
                z: (p0.z + p1.z + p2.z + p3.z) * 0.25,
                fill: col,
                stroke: col,
              });
            }
          }
        }
      };

      addPetalRing(8, 0.12, 56, 21, 0.34, 4.5, 10, false);
      addPetalRing(6, Math.PI / 8 + 0.12, 38, 15.5, 0.56, 3.6, 7, true);

      // 4. Center Receptacle Dome + Fibonacci Stamen Crown
      const domeRings = 3;
      const domeSlices = 10;
      const domeR = 13.5;
      const domeY = 5;
      const domeGrid: Vec3[][] = [];

      for (let ir = 0; ir <= domeRings; ir++) {
        const phi = (ir / domeRings) * (Math.PI * 0.48);
        const row: Vec3[] = [];
        for (let is = 0; is <= domeSlices; is++) {
          const theta = (is / domeSlices) * Math.PI * 2;
          const local: Vec3 = {
            x: Math.sin(phi) * Math.cos(theta) * domeR,
            y: domeY - Math.cos(phi) * (domeR * 0.65),
            z: Math.sin(phi) * Math.sin(theta) * domeR,
          };
          row.push(transform(local));
        }
        domeGrid.push(row);
      }

      for (let ir = 0; ir < domeRings; ir++) {
        for (let is = 0; is < domeSlices; is++) {
          const p0 = domeGrid[ir][is];
          const p1 = domeGrid[ir][is + 1];
          const p2 = domeGrid[ir + 1][is + 1];
          const p3 = domeGrid[ir + 1][is];
          const col = hslStr(
            tokens.warm[0],
            Math.min(88, tokens.warm[1] + 8),
            mix(isDay ? 44 : 42, isDay ? 70 : 72, 1 - ir / domeRings)
          );
          faces.push({
            kind: "poly",
            pts: [
              project(p0, cx, cy, fov, zoom),
              project(p1, cx, cy, fov, zoom),
              project(p2, cx, cy, fov, zoom),
              project(p3, cx, cy, fov, zoom),
            ],
            z: (p0.z + p1.z + p2.z + p3.z) * 0.25 + 1.5,
            fill: col,
            stroke: col,
          });
        }
      }

      const stamenCount = 18;
      const goldenAngle = 2.39996323;
      for (let i = 0; i < stamenCount; i++) {
        const frac = (i + 0.5) / stamenCount;
        const r = Math.sqrt(frac) * 14;
        const ang = i * goldenAngle;
        const base = transform({
          x: Math.cos(ang) * r * 0.65,
          y: domeY - 5,
          z: Math.sin(ang) * r * 0.65,
        });
        const tip = transform({
          x: Math.cos(ang) * (r * 1.15 + 3 + pulseBoost * 10),
          y: domeY - 12 - (1 - frac) * 6 - pulseBoost * 6,
          z: Math.sin(ang) * (r * 1.15 + 3 + pulseBoost * 10),
        });
        const pBase = project(base, cx, cy, fov, zoom);
        const pTip = project(tip, cx, cy, fov, zoom);

        faces.push({
          kind: "line",
          pts: [pBase, pTip],
          z: (base.z + tip.z) * 0.5 + 2,
          fill: hslStr(tokens.warm[0], tokens.warm[1], isDay ? 50 : 66, 0.85),
          lineWidth: 1.1 * zoom,
        });
        faces.push({
          kind: "dot",
          pts: [pTip],
          z: tip.z + 2.2,
          radius: 1.8 * pTip.scale,
          fill: hslStr(tokens.warm[0], 85, isDay ? 62 : 76, 0.95),
        });
      }

      // 5. Dotted Orbital Rings + Dotted Comet Trails + Safe Clamped Icon Positions
      const ringSteps = 76;
      const trailSteps = 18;
      const padX = 32;
      const padTop = 28;
      const padBottom = 68;

      ORBITS.forEach((spec, idx) => {
        const isHighlighted = activeOrbitRef.current === spec.id;
        const nodeColor = spec.tone === "warm" ? tokens.warm : tokens.accent;

        for (let k = 0; k < ringSteps; k++) {
          const theta = (k / ringSteps) * Math.PI * 2;
          const pt3 = transform(orbitPoint(spec, theta));
          const proj = project(pt3, cx, cy, fov, zoom);
          const frontFactor = pt3.z > 0 ? 1 : 0.42;
          const alpha = (isHighlighted ? 0.55 : 0.22) * frontFactor;

          faces.push({
            kind: "dot",
            pts: [proj],
            z: pt3.z,
            radius: (isHighlighted ? 1.35 : 0.95) * proj.scale,
            fill: hslStr(
              isHighlighted ? nodeColor[0] : tokens.muted[0],
              isHighlighted ? nodeColor[1] : tokens.muted[1],
              isHighlighted ? nodeColor[2] : tokens.muted[2],
              alpha
            ),
          });
        }

        const dir = spec.speed >= 0 ? 1 : -1;
        const currentTheta = spec.phase + simTime * spec.speed;

        for (let tIdx = 1; tIdx <= trailSteps; tIdx++) {
          const frac = 1 - tIdx / (trailSteps + 1);
          const trailTheta = currentTheta - dir * tIdx * 0.048;
          const pt3 = transform(orbitPoint(spec, trailTheta));
          const proj = project(pt3, cx, cy, fov, zoom);
          const frontFactor = pt3.z > 0 ? 1 : 0.5;

          faces.push({
            kind: "dot",
            pts: [proj],
            z: pt3.z + 0.5,
            radius: (0.65 + frac * (isHighlighted ? 2.2 : 1.7)) * proj.scale,
            fill: hslStr(
              nodeColor[0],
              nodeColor[1],
              nodeColor[2],
              Math.pow(frac, 1.35) * (isHighlighted ? 0.92 : 0.68) * frontFactor
            ),
          });
        }

        const nodePt3 = transform(orbitPoint(spec, currentTheta));
        const nodeProj = project(nodePt3, cx, cy, fov, zoom);
        const el = nodeRefs.current[idx];
        if (el) {
          const safeX = clamp(nodeProj.x, padX, Math.max(padX, width - padX));
          const safeY = clamp(nodeProj.y, padTop, Math.max(padTop, height - padBottom));
          const depthScale = isHighlighted
            ? Math.max(1.04, Math.min(1.14, nodeProj.scale * 1.06))
            : Math.max(0.86, Math.min(1.06, nodeProj.scale));
          const isBehind = !isHighlighted && nodePt3.z < -8;
          const distToFlowerCenter = Math.hypot(safeX - cx, safeY - cy);
          const behindFlowerHead = isBehind && distToFlowerCenter < 64 * zoom;
          el.style.transform = `translate3d(${safeX.toFixed(1)}px, ${safeY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`;
          el.style.zIndex = isBehind ? "10" : "30";
          el.style.opacity = behindFlowerHead ? "0.35" : isBehind ? "0.72" : "1";
        }
      });

      faces.sort((a, b) => a.z - b.z);

      for (const f of faces) {
        if (f.kind === "poly") {
          const [p0, p1, p2, p3] = f.pts;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineTo(p3.x, p3.y);
          ctx.closePath();
          ctx.fillStyle = f.fill;
          ctx.fill();
          if (f.stroke) {
            ctx.strokeStyle = f.stroke;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        } else if (f.kind === "line") {
          const [a, b] = f.pts;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = f.fill;
          ctx.lineWidth = f.lineWidth ?? 1.5;
          ctx.lineCap = "round";
          ctx.stroke();
        } else {
          const [p] = f.pts;
          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.4, f.radius ?? 1), 0, Math.PI * 2);
          ctx.fillStyle = f.fill;
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    if (prefersReducedMotion) {
      renderFrame(performance.now());
    } else {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro.disconnect();
      observer.disconnect();
    };
  }, [isDay, prefersReducedMotion]);

  const activeSpec = ORBITS.find((o) => o.id === activeOrbitId) ?? null;

  return (
    <div
      ref={stageRef}
      data-cat-ignore
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "relative flex h-[360px] w-full select-none flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface/75 sm:h-[440px] lg:h-[470px] 2xl:h-[510px]",
        !prefersReducedMotion && (isDragging ? "cursor-grabbing" : "cursor-grab")
      )}
      style={{ touchAction: "none" }}
    >
      {/* Subtle architectural dot texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage: "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Volumetric diagonal window beams (weather-aware) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700"
        style={{ opacity: palette.beamOpacity }}
      >
        <div
          className={cn(
            "absolute -top-24 left-1/4 h-[160%] w-28 -rotate-[26deg] blur-lg",
            !prefersReducedMotion && "animate-ray-breathe"
          )}
          style={{
            background: `linear-gradient(180deg, ${palette.beamPrimary} 0%, ${palette.beamFade} 55%, transparent 90%)`,
          }}
        />
        <div
          className="absolute -left-16 -top-16 h-64 w-64 rounded-full blur-2xl"
          style={{
            background: `radial-gradient(circle, ${palette.beamHalo} 0%, transparent 70%)`,
          }}
        />
      </div>

      {/* 3D Flower & Dotted Orbit Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      />

      {/* Flower Easter Egg Quip Bubble */}
      {flowerQuip && (
        <div
          aria-live="polite"
          className={cn(
            "pointer-events-none absolute left-1/2 top-3 z-40 -translate-x-1/2 whitespace-nowrap rounded-full border bg-surface-elevated/95 px-3 py-1 font-mono text-[11px] shadow-md backdrop-blur-sm",
            flowerQuip.tone === "warm"
              ? "border-warm/50 text-warm"
              : "border-accent/50 text-accent"
          )}
        >
          {flowerQuip.text}
        </div>
      )}

      {/* Interactive Orbiting Pills */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {ORBITS.map((spec, idx) => {
          const isSelected = activeOrbitId === spec.id;
          const Icon = spec.Icon;
          return (
            <button
              key={spec.id}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              type="button"
              onMouseEnter={() => setHoveredId(spec.id)}
              onMouseLeave={() => setHoveredId(null)}
              onFocus={() => setHoveredId(spec.id)}
              onBlur={() => setHoveredId(null)}
              onClick={() =>
                setSelectedId((prev) => (prev === spec.id ? null : spec.id))
              }
              aria-label={`${t(`about.orbit.${spec.id}.label`)}: ${t(`about.orbit.${spec.id}.value`)}`}
              title={t(`about.orbit.${spec.id}.label`)}
              aria-pressed={selectedId === spec.id}
              className={cn(
                "pointer-events-auto absolute left-0 top-0 inline-flex h-9 w-9 items-center justify-center rounded-full border shadow-sm transition-[background-color,border-color,color,box-shadow] duration-200",
                isSelected
                  ? spec.tone === "warm"
                    ? "border-warm/70 bg-surface-elevated text-foreground ring-2 ring-warm/30"
                    : "border-accent/70 bg-surface-elevated text-foreground ring-2 ring-accent/30"
                  : "border-border bg-surface-elevated/90 text-foreground/90 hover:border-foreground/30 hover:bg-surface-elevated"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  spec.tone === "warm" ? "text-warm" : "text-accent"
                )}
                strokeWidth={1.85}
                aria-hidden={true}
              />
            </button>
          );
        })}
      </div>

      {/* Bottom Floating Readout Card / Hint */}
      <div className="relative z-40 mt-auto border-t border-border/70 bg-surface-elevated/85 px-4 py-2.5 backdrop-blur-sm">
        {activeSpec ? (
          <div className="flex items-center justify-between gap-3 text-xs">
            <div className="flex min-w-0 items-center gap-2">
              <activeSpec.Icon
                className={cn(
                  "h-3.5 w-3.5 shrink-0",
                  activeSpec.tone === "warm" ? "text-warm" : "text-accent"
                )}
                strokeWidth={1.85}
                aria-hidden={true}
              />
              <span
                className={cn(
                  "shrink-0 font-mono text-[11px] font-medium uppercase tracking-wider",
                  activeSpec.tone === "warm" ? "text-warm" : "text-accent"
                )}
              >
                {t(`about.orbit.${activeSpec.id}.label`)}
              </span>
              <span className="truncate font-medium text-foreground">
                {t(`about.orbit.${activeSpec.id}.value`)}
              </span>
            </div>
            {selectedId && (
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label={t("nav.closeMenu")}
                className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                <X className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>
        ) : (
          <p className="text-center font-mono text-[11px] text-muted-foreground">
            {t("about.orbitHint")}
          </p>
        )}
      </div>
    </div>
  );
}
