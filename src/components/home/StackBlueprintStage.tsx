"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, type LucideIcon } from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useAtmosphere } from "@/hooks/useAtmosphere";
import { getAtmospherePalette } from "@/lib/atmosphere-palette";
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

type StratumId = "canopy" | "crown" | "trunk" | "surfaceRoots" | "deepRoots";

function getStratum(shelfId: string): StratumId {
  if (shelfId === "design") return "crown";
  if (shelfId === "frontend") return "canopy";
  if (shelfId === "backend") return "trunk";
  if (shelfId === "infra") return "surfaceRoots";
  return "deepRoots";
}

interface BranchCurve {
  pts: Vec3[];
  stratum: StratumId;
  widthStart: number;
  widthEnd: number;
}

const TREE_CURVES: BranchCurve[] = [
  // Trunk (Backend & Data)
  {
    stratum: "trunk",
    widthStart: 13,
    widthEnd: 7,
    pts: [
      { x: 0, y: 46, z: 0 },
      { x: -3, y: 18, z: 4 },
      { x: 2, y: -12, z: -2 },
      { x: 0, y: -38, z: 0 },
    ],
  },
  {
    stratum: "trunk",
    widthStart: 7,
    widthEnd: 3.4,
    pts: [
      { x: 0, y: -22, z: 0 },
      { x: -26, y: -44, z: 14 },
      { x: -56, y: -64, z: 24 },
    ],
  },
  {
    stratum: "trunk",
    widthStart: 6.5,
    widthEnd: 3.2,
    pts: [
      { x: 0, y: -26, z: 0 },
      { x: 28, y: -48, z: -12 },
      { x: 58, y: -66, z: -20 },
    ],
  },
  {
    stratum: "trunk",
    widthStart: 6,
    widthEnd: 2.8,
    pts: [
      { x: 0, y: -34, z: 0 },
      { x: -6, y: -64, z: -16 },
      { x: 6, y: -88, z: -6 },
    ],
  },

  // Canopy & Crown Limbs (Frontend & Design)
  {
    stratum: "canopy",
    widthStart: 3.6,
    widthEnd: 1.4,
    pts: [
      { x: -56, y: -64, z: 24 },
      { x: -80, y: -76, z: 34 },
      { x: -98, y: -84, z: 18 },
    ],
  },
  {
    stratum: "canopy",
    widthStart: 3.4,
    widthEnd: 1.4,
    pts: [
      { x: -56, y: -64, z: 24 },
      { x: -48, y: -86, z: 42 },
      { x: -32, y: -98, z: 36 },
    ],
  },
  {
    stratum: "canopy",
    widthStart: 3.4,
    widthEnd: 1.4,
    pts: [
      { x: 58, y: -66, z: -20 },
      { x: 84, y: -78, z: -10 },
      { x: 96, y: -86, z: 12 },
    ],
  },
  {
    stratum: "crown",
    widthStart: 3.0,
    widthEnd: 1.2,
    pts: [
      { x: 6, y: -88, z: -6 },
      { x: -24, y: -104, z: -16 },
      { x: -44, y: -112, z: -4 },
    ],
  },
  {
    stratum: "crown",
    widthStart: 3.0,
    widthEnd: 1.2,
    pts: [
      { x: 6, y: -88, z: -6 },
      { x: 34, y: -104, z: 8 },
      { x: 52, y: -108, z: 18 },
    ],
  },

  // Surface Roots (Infra & Tooling)
  {
    stratum: "surfaceRoots",
    widthStart: 8.5,
    widthEnd: 1.8,
    pts: [
      { x: 0, y: 46, z: 0 },
      { x: -36, y: 56, z: 24 },
      { x: -74, y: 66, z: 38 },
      { x: -102, y: 74, z: 28 },
    ],
  },
  {
    stratum: "surfaceRoots",
    widthStart: 8.0,
    widthEnd: 1.8,
    pts: [
      { x: 0, y: 46, z: 0 },
      { x: 36, y: 56, z: 18 },
      { x: 76, y: 64, z: 32 },
      { x: 100, y: 72, z: 16 },
    ],
  },
  {
    stratum: "surfaceRoots",
    widthStart: 7.4,
    widthEnd: 1.6,
    pts: [
      { x: 0, y: 46, z: 0 },
      { x: 14, y: 56, z: -36 },
      { x: 34, y: 66, z: -64 },
      { x: 54, y: 74, z: -76 },
    ],
  },
  {
    stratum: "surfaceRoots",
    widthStart: 7.0,
    widthEnd: 1.6,
    pts: [
      { x: 0, y: 46, z: 0 },
      { x: -24, y: 58, z: -30 },
      { x: -56, y: 68, z: -52 },
      { x: -82, y: 76, z: -60 },
    ],
  },

  // Deep Taproots (CS & Algorithms)
  {
    stratum: "deepRoots",
    widthStart: 7.5,
    widthEnd: 1.4,
    pts: [
      { x: 0, y: 48, z: 0 },
      { x: -6, y: 78, z: 8 },
      { x: 4, y: 104, z: -6 },
      { x: -4, y: 128, z: 2 },
    ],
  },
  {
    stratum: "deepRoots",
    widthStart: 4.8,
    widthEnd: 1.2,
    pts: [
      { x: -6, y: 78, z: 8 },
      { x: -34, y: 98, z: 22 },
      { x: -58, y: 118, z: 14 },
    ],
  },
  {
    stratum: "deepRoots",
    widthStart: 4.8,
    widthEnd: 1.2,
    pts: [
      { x: 4, y: 92, z: -6 },
      { x: 36, y: 110, z: 14 },
      { x: 64, y: 124, z: 22 },
    ],
  },
];

interface LeafBouquet {
  center: Vec3;
  scale: number;
  stratum: "canopy" | "crown";
}

const LEAF_BOUQUETS: LeafBouquet[] = [
  { center: { x: -96, y: -84, z: 18 }, scale: 1.05, stratum: "canopy" },
  { center: { x: -68, y: -74, z: 36 }, scale: 0.95, stratum: "canopy" },
  { center: { x: -32, y: -96, z: 36 }, scale: 1.15, stratum: "canopy" },
  { center: { x: 88, y: -82, z: 10 }, scale: 1.05, stratum: "canopy" },
  { center: { x: 58, y: -68, z: -22 }, scale: 0.95, stratum: "canopy" },
  { center: { x: -44, y: -112, z: -4 }, scale: 1.0, stratum: "crown" },
  { center: { x: 6, y: -92, z: -8 }, scale: 1.2, stratum: "crown" },
  { center: { x: 50, y: -108, z: 18 }, scale: 1.0, stratum: "crown" },
];

function getStratumAnchors(stratum: StratumId, count: number): Vec3[] {
  if (stratum === "canopy") {
    return [
      { x: -112, y: -92, z: 22 },
      { x: -34, y: -116, z: 42 },
      { x: 104, y: -92, z: 18 },
      { x: 64, y: -64, z: -34 },
    ].slice(0, count);
  }
  if (stratum === "crown") {
    return [
      { x: -62, y: -118, z: -8 },
      { x: 6, y: -110, z: -18 },
      { x: 68, y: -114, z: 22 },
    ].slice(0, count);
  }
  if (stratum === "trunk") {
    return [
      { x: -58, y: -18, z: 24 },
      { x: 58, y: -36, z: -18 },
      { x: -52, y: 20, z: -22 },
      { x: 54, y: 14, z: 24 },
    ].slice(0, count);
  }
  if (stratum === "surfaceRoots") {
    return [
      { x: -106, y: 74, z: 28 },
      { x: 106, y: 72, z: 18 },
      { x: 58, y: 74, z: -72 },
      { x: -84, y: 76, z: -56 },
    ].slice(0, count);
  }
  return [
    { x: -72, y: 118, z: 16 },
    { x: 74, y: 122, z: 22 },
    { x: -4, y: 132, z: 2 },
    { x: 42, y: 94, z: -36 },
  ].slice(0, count);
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

function project(
  p: Vec3,
  cx: number,
  cy: number,
  fov: number,
  zoom: number
): ProjectedPoint {
  const scale = fov / Math.max(140, fov - p.z * zoom);
  return {
    x: cx + p.x * zoom * scale,
    y: cy + p.y * zoom * scale,
    z: p.z,
    scale: scale * zoom,
  };
}

function evalPolyline(pts: Vec3[], u: number): Vec3 {
  const scaled = clamp(u, 0, 1) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(scaled));
  const f = scaled - i;
  return {
    x: pts[i].x + (pts[i + 1].x - pts[i].x) * f,
    y: pts[i].y + (pts[i + 1].y - pts[i].y) * f,
    z: pts[i].z + (pts[i + 1].z - pts[i].z) * f,
  };
}

function parseHslVar(
  raw: string,
  fallback: [number, number, number]
): [number, number, number] {
  const parts = raw
    .trim()
    .split(/[\s,/%]+/)
    .filter(Boolean)
    .map(Number);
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

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Sculpted 3D Botanical Strata Ecosystem:
 * Shaded 3D tapered bark/root ribbons + 3D faceted foliage leaf-clusters + glowing crown buds.
 * Roots (CS & Infra) -> Trunk (Backend & Data) -> Canopy & Crown (Frontend & Design).
 */
export function StackBlueprintStage({
  shelfId,
  tone,
  tools,
}: StackBlueprintStageProps): React.ReactElement {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const { activeScene, activeWeather } = useAtmosphere();
  const isDay = activeScene === "day";
  const palette = getAtmospherePalette(activeScene, activeWeather);

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(
    tools[0]?.key ?? null
  );
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const activeKey = hoveredKey ?? selectedKey;
  const activeKeyRef = useRef<string | null>(null);
  activeKeyRef.current = activeKey;

  const zoomTargetRef = useRef<number>(1);
  zoomTargetRef.current = zoomLevel;
  const zoomCurrentRef = useRef<number>(1);

  const toolsRef = useRef<BlueprintTool[]>(tools);
  toolsRef.current = tools;

  const activeStratum = getStratum(shelfId);
  const stratumRef = useRef<StratumId>(activeStratum);
  stratumRef.current = activeStratum;

  const camRef = useRef<{
    yaw: number;
    pitch: number;
    velYaw: number;
    velPitch: number;
  }>({
    yaw: 0.22,
    pitch: -0.14,
    velYaw: 0,
    velPitch: 0,
  });

  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    lastX: number;
    lastY: number;
  }>({
    active: false,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
  });

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>): void => {
      if ((e.target as HTMLElement).closest("button")) return;
      if (prefersReducedMotion) return;

      dragRef.current = {
        active: true,
        pointerId: e.pointerId,
        lastX: e.clientX,
        lastY: e.clientY,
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
      const ds = dragRef.current;
      if (!ds.active || ds.pointerId !== e.pointerId) return;

      const dx = e.clientX - ds.lastX;
      const dy = e.clientY - ds.lastY;
      ds.lastX = e.clientX;
      ds.lastY = e.clientY;

      const dYaw = dx * 0.0085;
      const dPitch = dy * 0.006;
      camRef.current.yaw += dYaw;
      camRef.current.pitch = clamp(camRef.current.pitch + dPitch, -0.45, 0.28);
      camRef.current.velYaw = dYaw;
      camRef.current.velPitch = dPitch;
    },
    []
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>): void => {
      const ds = dragRef.current;
      if (!ds.active || ds.pointerId !== e.pointerId) return;
      ds.active = false;
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    },
    []
  );

  const adjustZoom = useCallback((delta: number): void => {
    setZoomLevel((prev) => Number(clamp(prev + delta, 0.82, 1.42).toFixed(2)));
  }, []);

  const resetView = useCallback((): void => {
    setZoomLevel(1);
    camRef.current = { yaw: 0.22, pitch: -0.14, velYaw: 0, velPitch: 0 };
  }, []);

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
      const accent = parseHslVar(
        style.getPropertyValue("--accent"),
        isDay ? [211, 65, 42] : [214, 82, 68]
      );
      const warm = parseHslVar(
        style.getPropertyValue("--warm"),
        isDay ? [26, 70, 52] : [38, 78, 65]
      );
      const muted = parseHslVar(
        style.getPropertyValue("--muted-foreground"),
        isDay ? [220, 12, 40] : [220, 14, 64]
      );
      return { accent, warm, muted };
    };

    let tokens = readTokens();
    const observer = new MutationObserver(() => {
      tokens = readTokens();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    let simTime = 0;
    let lastNow = performance.now();
    let rafId = 0;

    const renderFrame = (now: number): void => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;

      const cam = camRef.current;
      zoomCurrentRef.current +=
        (zoomTargetRef.current - zoomCurrentRef.current) * 0.14;

      if (!prefersReducedMotion) {
        simTime += dt;
        if (!dragRef.current.active) {
          cam.yaw += cam.velYaw + dt * 0.08;
          cam.pitch = clamp(cam.pitch + cam.velPitch, -0.45, 0.28);
          cam.velYaw *= 0.9;
          cam.velPitch *= 0.9;
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.46;
      const baseScale = Math.min(width / 410, height / 390, 1.12);
      const zoom = baseScale * zoomCurrentRef.current;
      const fov = 560;

      const transform = (p: Vec3): Vec3 =>
        rotateX(rotateY(p, cam.yaw), cam.pitch);

      const activeHue = tone === "warm" ? tokens.warm : tokens.accent;
      const curStratum = stratumRef.current;
      const lightDir: Vec3 = { x: -0.48, y: -0.7, z: 0.52 };
      const lightLen = Math.hypot(lightDir.x, lightDir.y, lightDir.z);
      lightDir.x /= lightLen;
      lightDir.y /= lightLen;
      lightDir.z /= lightLen;

      // 1. Soft Horizon Soil Disc (translucent radial gradient + delicate dotted rim)
      const soilCenter = project(transform({ x: 0, y: 46, z: 0 }), cx, cy, fov, zoom);
      const soilRx = 122 * zoom;
      const soilRy = 34 * zoom;
      const soilGrad = ctx.createRadialGradient(
        soilCenter.x,
        soilCenter.y,
        4,
        soilCenter.x,
        soilCenter.y,
        soilRx
      );
      soilGrad.addColorStop(
        0,
        hslStr(activeHue[0], activeHue[1], activeHue[2], isDay ? 0.14 : 0.16)
      );
      soilGrad.addColorStop(1, hslStr(activeHue[0], activeHue[1], activeHue[2], 0));
      ctx.beginPath();
      ctx.ellipse(soilCenter.x, soilCenter.y, soilRx, soilRy, 0, 0, Math.PI * 2);
      ctx.fillStyle = soilGrad;
      ctx.fill();

      const horizonSteps = 60;
      for (let i = 0; i < horizonSteps; i++) {
        const theta = (i / horizonSteps) * Math.PI * 2;
        const pt3 = transform({
          x: Math.cos(theta) * 116,
          y: 46,
          z: Math.sin(theta) * 92,
        });
        const p = project(pt3, cx, cy, fov, zoom);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.0 * Math.min(1.2, zoom), 0, Math.PI * 2);
        ctx.fillStyle = hslStr(
          tokens.muted[0],
          tokens.muted[1],
          tokens.muted[2],
          pt3.z > 0 ? 0.34 : 0.12
        );
        ctx.fill();
      }

      // 2. Depth-sorted 3D Shaded Bark Quads + 3D Leaf Facets + Sap Pulses
      interface DrawItem {
        z: number;
        draw: () => void;
      }
      const drawQueue: DrawItem[] = [];

      // Shaded 3D tapered trunk/branch/root quads
      for (const curve of TREE_CURVES) {
        const isLit = curve.stratum === curStratum;
        const segs = 10;

        for (let i = 0; i < segs; i++) {
          const u0 = i / segs;
          const u1 = (i + 1) / segs;
          const p0_3 = transform(evalPolyline(curve.pts, u0));
          const p1_3 = transform(evalPolyline(curve.pts, u1));
          const p0 = project(p0_3, cx, cy, fov, zoom);
          const p1 = project(p1_3, cx, cy, fov, zoom);

          const dx = p1.x - p0.x;
          const dy = p1.y - p0.y;
          const segLen = Math.hypot(dx, dy) || 1;
          const nx = -dy / segLen;
          const ny = dx / segLen;

          const r0 = (curve.widthStart + (curve.widthEnd - curve.widthStart) * u0) * 0.5 * zoom;
          const r1 = (curve.widthStart + (curve.widthEnd - curve.widthStart) * u1) * 0.5 * zoom;

          // Split each segment into lit side & shadow side for real 3D cylinder feel
          const litColor = isLit
            ? hslStr(activeHue[0], activeHue[1], isDay ? 50 : 66, 0.92)
            : hslStr(isDay ? 28 : 224, isDay ? 24 : 20, isDay ? 44 : 40, 0.55);
          const shadowColor = isLit
            ? hslStr(activeHue[0], activeHue[1], isDay ? 34 : 44, 0.92)
            : hslStr(isDay ? 28 : 224, isDay ? 20 : 18, isDay ? 30 : 28, 0.55);

          drawQueue.push({
            z: (p0_3.z + p1_3.z) * 0.5,
            draw: () => {
              // Lit half
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p0.x + nx * r0, p0.y + ny * r0);
              ctx.lineTo(p1.x + nx * r1, p1.y + ny * r1);
              ctx.lineTo(p1.x, p1.y);
              ctx.closePath();
              ctx.fillStyle = litColor;
              ctx.fill();

              // Shadow half
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p0.x - nx * r0, p0.y - ny * r0);
              ctx.lineTo(p1.x - nx * r1, p1.y - ny * r1);
              ctx.lineTo(p1.x, p1.y);
              ctx.closePath();
              ctx.fillStyle = shadowColor;
              ctx.fill();
            },
          });
        }

        // Gentle glowing sap/light pulse along active stratum
        if (isLit && !prefersReducedMotion) {
          const pulseU = (simTime * 0.42 + curve.pts[0].x * 0.01) % 1;
          const uSafe = pulseU < 0 ? pulseU + 1 : pulseU;
          const p3 = transform(evalPolyline(curve.pts, uSafe));
          const p = project(p3, cx, cy, fov, zoom);
          drawQueue.push({
            z: p3.z + 3,
            draw: () => {
              ctx.beginPath();
              ctx.arc(p.x, p.y, 2.4 * zoom, 0, Math.PI * 2);
              ctx.fillStyle = hslStr(activeHue[0], 92, isDay ? 58 : 78, 0.95);
              ctx.fill();
            },
          });
        }
      }

      // 3. Sculpted 3D Leaf Bouquets & Crown Blossoms (no flat circles!)
      LEAF_BOUQUETS.forEach((bouquet, bIdx) => {
        const isLit =
          bouquet.stratum === curStratum ||
          (curStratum === "crown" && bouquet.stratum === "canopy");
        const isCrown = bouquet.stratum === "crown";
        const leafCount = 6;

        for (let lIdx = 0; lIdx < leafCount; lIdx++) {
          const angle = (lIdx / leafCount) * Math.PI * 2 + bIdx * 0.7;
          const pitch = 0.35 + (lIdx % 2) * 0.35;
          const leafLen = 19 * bouquet.scale;
          const leafW = 8.5 * bouquet.scale;

          const makeLeafPt = (lx: number, ly: number, lz: number): Vec3 => {
            const p = rotateY(rotateX({ x: lx, y: ly, z: lz }, pitch), angle);
            return transform({
              x: bouquet.center.x + p.x,
              y: bouquet.center.y + p.y,
              z: bouquet.center.z + p.z,
            });
          };

          const base3 = makeLeafPt(0, 0, 0);
          const left3 = makeLeafPt(-leafW, -3, leafLen * 0.48);
          const tip3 = makeLeafPt(0, 2, leafLen);
          const right3 = makeLeafPt(leafW, -3, leafLen * 0.48);

          const d1 = {
            x: tip3.x - base3.x,
            y: tip3.y - base3.y,
            z: tip3.z - base3.z,
          };
          const d2 = {
            x: right3.x - left3.x,
            y: right3.y - left3.y,
            z: right3.z - left3.z,
          };
          const nx = d1.y * d2.z - d1.z * d2.y;
          const ny = d1.z * d2.x - d1.x * d2.z;
          const nz = d1.x * d2.y - d1.y * d2.x;
          const nLen = Math.hypot(nx, ny, nz) || 1;
          const ndotl =
            (nx * lightDir.x + ny * lightDir.y + nz * lightDir.z) / nLen;
          const shade = 0.45 + 0.55 * Math.max(0, Math.abs(ndotl));

          let fill: string;
          if (isCrown && curStratum === "crown") {
            fill = hslStr(
              tokens.warm[0],
              tokens.warm[1],
              isDay ? 56 + shade * 28 : 48 + shade * 32,
              0.92
            );
          } else if (isLit) {
            fill = hslStr(
              isDay ? 152 : activeHue[0],
              isDay ? 44 : 58,
              isDay ? 38 + shade * 30 : 32 + shade * 38,
              0.9
            );
          } else {
            fill = hslStr(
              isDay ? 152 : 220,
              isDay ? 18 : 20,
              isDay ? 48 + shade * 20 : 24 + shade * 20,
              0.42
            );
          }

          const p0 = project(base3, cx, cy, fov, zoom);
          const p1 = project(left3, cx, cy, fov, zoom);
          const p2 = project(tip3, cx, cy, fov, zoom);
          const p3 = project(right3, cx, cy, fov, zoom);

          drawQueue.push({
            z: (base3.z + left3.z + tip3.z + right3.z) * 0.25,
            draw: () => {
              ctx.beginPath();
              ctx.moveTo(p0.x, p0.y);
              ctx.lineTo(p1.x, p1.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.lineTo(p3.x, p3.y);
              ctx.closePath();
              ctx.fillStyle = fill;
              ctx.fill();
              ctx.strokeStyle = fill;
              ctx.lineWidth = 0.5;
              ctx.stroke();
            },
          });
        }
      });

      drawQueue.sort((a, b) => a.z - b.z);
      for (const item of drawQueue) item.draw();

      // 4. Position Active Stratum Tool Nodes
      const curTools = toolsRef.current;
      const anchors = getStratumAnchors(curStratum, curTools.length);
      const padX = 56;
      const padTop = 58;
      const padBottom = 68;

      curTools.forEach((tool, idx) => {
        const anchor = anchors[idx] ?? { x: 0, y: 0, z: 0 };
        const floatY = prefersReducedMotion
          ? 0
          : Math.sin(simTime * 1.3 + idx * 1.6) * 3.5;
        const pt3 = transform({ x: anchor.x, y: anchor.y + floatY, z: anchor.z });
        const proj = project(pt3, cx, cy, fov, zoom);
        const isHighlighted = activeKeyRef.current === tool.key;

        ctx.beginPath();
        ctx.arc(proj.x, proj.y, (isHighlighted ? 4 : 2.5) * zoom, 0, Math.PI * 2);
        ctx.fillStyle = hslStr(
          activeHue[0],
          activeHue[1],
          activeHue[2],
          isHighlighted ? 0.95 : 0.65
        );
        ctx.fill();

        const el = nodeRefs.current[idx];
        if (el) {
          const safeX = clamp(proj.x, padX, Math.max(padX, width - padX));
          const safeY = clamp(
            proj.y,
            padTop,
            Math.max(padTop, height - padBottom)
          );
          const scale = clamp(proj.scale * 0.95, 0.82, 1.28);
          el.style.transform = `translate3d(${safeX.toFixed(1)}px, ${safeY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
          el.style.zIndex = isHighlighted ? "35" : pt3.z > 0 ? "25" : "15";
          el.style.opacity = !isHighlighted && pt3.z < -18 ? "0.7" : "1";
        }
      });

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
  }, [isDay, prefersReducedMotion, tone, shelfId]);

  const selectedTool =
    tools.find((item) => item.key === activeKey) ?? tools[0] ?? null;
  const isWarm = tone === "warm";

  return (
    <div
      ref={stageRef}
      data-cat-ignore
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={cn(
        "relative flex h-[390px] w-full select-none flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface/75 sm:h-[440px] lg:h-[470px]",
        !prefersReducedMotion && (isDragging ? "cursor-grabbing" : "cursor-grab")
      )}
      style={{ touchAction: "none" }}
    >
      {/* Dot-grid texture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* Atmospheric glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700"
        style={{ opacity: palette.beamOpacity }}
      >
        <div
          className="absolute -left-16 -top-16 h-64 w-64 rounded-full blur-2xl"
          style={{
            background: `radial-gradient(circle, ${palette.beamHalo} 0%, transparent 70%)`,
          }}
        />
      </div>

      {/* Top Toolbar: Active Stratum + Zoom Controls */}
      <div className="relative z-40 flex items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-2 rounded-full border border-border bg-surface-elevated/85 px-3 py-1 backdrop-blur-sm">
          <span
            aria-hidden="true"
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              isWarm ? "bg-warm" : "bg-accent"
            )}
          />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-foreground">
            {t(`stackSection.shelves.${shelfId}.title`)}
          </span>
        </div>

        <div className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-surface-elevated/90 p-1 shadow-sm backdrop-blur-sm">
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
            {Math.round(zoomLevel * 100)}%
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

      {/* 3D Botanical Strata Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Interactive Stratum Tool Nodes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {tools.map(({ key, Icon }, idx) => {
          const isSelected = activeKey === key;
          const label = t(`stackSection.shelves.${shelfId}.tools.${key}.name`);

          return (
            <button
              key={key}
              ref={(el) => {
                nodeRefs.current[idx] = el;
              }}
              type="button"
              onMouseEnter={() => setHoveredKey(key)}
              onMouseLeave={() => setHoveredKey(null)}
              onFocus={() => setHoveredKey(key)}
              onBlur={() => setHoveredKey(null)}
              onClick={() => setSelectedKey(key)}
              aria-label={label}
              aria-pressed={selectedKey === key}
              className={cn(
                "pointer-events-auto absolute left-0 top-0 inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-[11px] font-medium shadow-sm backdrop-blur-md transition-[background-color,border-color,color,box-shadow] duration-200",
                isSelected
                  ? isWarm
                    ? "border-warm/70 bg-surface-elevated text-foreground ring-2 ring-warm/25"
                    : "border-accent/70 bg-surface-elevated text-foreground ring-2 ring-accent/25"
                  : "border-border bg-surface-elevated/90 text-foreground/90 hover:border-foreground/30 hover:bg-surface-elevated"
              )}
            >
              <Icon
                className={cn(
                  "h-3.5 w-3.5 shrink-0",
                  isWarm ? "text-warm" : "text-accent"
                )}
                strokeWidth={1.85}
                aria-hidden="true"
              />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Bottom Detail Bar */}
      <div className="relative z-40 mt-auto border-t border-border/70 bg-surface-elevated/90 px-4 py-2.5 backdrop-blur-sm">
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
