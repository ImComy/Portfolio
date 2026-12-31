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

// Staggered 3D terrain coordinates (not a circle/orbit — asymmetric architectural placement)
function getBeaconCoords(idx: number, total: number): { gx: number; gz: number; elev: number } {
  if (total === 3) {
    const layout = [
      { gx: -96, gz: -36, elev: 62 },
      { gx: 10, gz: 46, elev: 76 },
      { gx: 102, gz: -24, elev: 58 },
    ];
    return layout[idx] ?? layout[0];
  }
  const layout = [
    { gx: -102, gz: -46, elev: 68 },
    { gx: 86, gz: -52, elev: 56 },
    { gx: -54, gz: 52, elev: 62 },
    { gx: 98, gz: 44, elev: 74 },
  ];
  return layout[idx] ?? layout[0];
}

/**
 * Interactive 3D Topographical Wave Terrain + Elevated Tool Beacons:
 * Renders a calm, undulating 3D wireframe/dot terrain mesh with pointer-reactive
 * elevation ripples, vertical dotted drop-lines anchoring each tool beacon to the mesh,
 * drag-to-tilt camera controls, and +/-/Reset zoom.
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

  const pointerWorldRef = useRef<{ nx: number; ny: number; active: boolean }>({
    nx: 0,
    ny: 0,
    active: false,
  });

  const camRef = useRef<{
    yaw: number;
    pitch: number;
    velYaw: number;
    velPitch: number;
  }>({
    yaw: -0.36,
    pitch: -0.46,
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
      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        pointerWorldRef.current = {
          nx: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          ny: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
          active: true,
        };
      }

      const ds = dragRef.current;
      if (!ds.active || ds.pointerId !== e.pointerId) return;

      const dx = e.clientX - ds.lastX;
      const dy = e.clientY - ds.lastY;
      ds.lastX = e.clientX;
      ds.lastY = e.clientY;

      const dYaw = dx * 0.0075;
      const dPitch = dy * 0.0055;
      camRef.current.yaw = clamp(camRef.current.yaw + dYaw, -0.95, 0.45);
      camRef.current.pitch = clamp(camRef.current.pitch + dPitch, -0.78, -0.22);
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

  const handlePointerLeave = useCallback((): void => {
    pointerWorldRef.current.active = false;
  }, []);

  const adjustZoom = useCallback((delta: number): void => {
    setZoomLevel((prev) => Number(clamp(prev + delta, 0.82, 1.42).toFixed(2)));
  }, []);

  const resetView = useCallback((): void => {
    setZoomLevel(1);
    camRef.current = { yaw: -0.36, pitch: -0.46, velYaw: 0, velPitch: 0 };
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
      const border = parseHslVar(
        style.getPropertyValue("--border"),
        isDay ? [36, 16, 84] : [226, 22, 20]
      );
      return { accent, warm, muted, border };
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
          cam.yaw = clamp(cam.yaw + cam.velYaw, -0.95, 0.45);
          cam.pitch = clamp(cam.pitch + cam.velPitch, -0.78, -0.22);
          cam.velYaw *= 0.9;
          cam.velPitch *= 0.9;
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width * 0.5;
      const cy = height * 0.56;
      const baseScale = Math.min(width / 410, height / 360, 1.16);
      const zoom = baseScale * zoomCurrentRef.current;
      const fov = 560;

      const transform = (p: Vec3): Vec3 =>
        rotateX(rotateY(p, cam.yaw), cam.pitch);

      const activeHue = tone === "warm" ? tokens.warm : tokens.accent;
      const pw = pointerWorldRef.current;
      const rippleCx = pw.nx * 130;
      const rippleCz = pw.ny * 100;

      // Height function for the calm topographical terrain mesh
      const terrainHeight = (gx: number, gz: number): number => {
        const baseWave =
          Math.sin(gx * 0.022 + simTime * 0.85) * 9 +
          Math.cos(gz * 0.028 - simTime * 0.65) * 8;
        let pointerBump = 0;
        if (pw.active && !prefersReducedMotion) {
          const dist = Math.hypot(gx - rippleCx, gz - rippleCz);
          pointerBump = -Math.exp(-(dist * dist) / 4200) * 16;
        }
        return 26 + baseWave + pointerBump;
      };

      // 1. Build 3D Topographical Grid (13 x 9)
      const cols = 13;
      const rows = 9;
      const spanX = 280;
      const spanZ = 180;
      const mesh: { pt3: Vec3; proj: ProjectedPoint; h: number }[][] = [];

      for (let r = 0; r < rows; r++) {
        const rowArr: { pt3: Vec3; proj: ProjectedPoint; h: number }[] = [];
        const gz = ((r / (rows - 1)) - 0.5) * spanZ;
        for (let c = 0; c < cols; c++) {
          const gx = ((c / (cols - 1)) - 0.5) * spanX;
          const gy = terrainHeight(gx, gz);
          const pt3 = transform({ x: gx, y: gy, z: gz });
          const proj = project(pt3, cx, cy, fov, zoom);
          rowArr.push({ pt3, proj, h: gy });
        }
        mesh.push(rowArr);
      }

      // Draw subtle wireframe contour lines across the 3D terrain
      ctx.lineWidth = 0.85;
      for (let r = 0; r < rows; r++) {
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const p = mesh[r][c].proj;
          if (c === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        const depthAlpha = 0.14 + (r / rows) * 0.18;
        ctx.strokeStyle = hslStr(
          tokens.muted[0],
          tokens.muted[1],
          tokens.muted[2],
          depthAlpha
        );
        ctx.stroke();
      }

      for (let c = 0; c < cols; c++) {
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const p = mesh[r][c].proj;
          if (r === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = hslStr(
          tokens.muted[0],
          tokens.muted[1],
          tokens.muted[2],
          0.14
        );
        ctx.stroke();
      }

      // Draw crisp terrain vertices
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const { proj, h } = mesh[r][c];
          const liftFactor = clamp((26 - h) / 22, 0, 1);
          ctx.beginPath();
          ctx.arc(
            proj.x,
            proj.y,
            (1.1 + liftFactor * 0.9) * Math.min(1.25, zoom),
            0,
            Math.PI * 2
          );
          ctx.fillStyle =
            liftFactor > 0.2
              ? hslStr(activeHue[0], activeHue[1], activeHue[2], 0.35 + liftFactor * 0.45)
              : hslStr(tokens.muted[0], tokens.muted[1], tokens.muted[2], 0.28);
          ctx.fill();
        }
      }

      // 2. Elevated Tool Beacons + Vertical Dotted Drop-Lines to Terrain
      const curTools = toolsRef.current;
      const padX = 56;
      const padTop = 58;
      const padBottom = 68;

      curTools.forEach((tool, idx) => {
        const isHighlighted = activeKeyRef.current === tool.key;
        const { gx, gz, elev } = getBeaconCoords(idx, curTools.length);
        const groundY = terrainHeight(gx, gz);
        const hoverFloat = prefersReducedMotion
          ? 0
          : Math.sin(simTime * 1.4 + idx * 1.5) * 4;
        const topY = groundY - elev - (isHighlighted ? 12 : 0) + hoverFloat;

        const base3 = transform({ x: gx, y: groundY, z: gz });
        const top3 = transform({ x: gx, y: topY, z: gz });
        const baseProj = project(base3, cx, cy, fov, zoom);
        const topProj = project(top3, cx, cy, fov, zoom);

        // Glowing anchor ring on terrain directly beneath the tool
        ctx.beginPath();
        ctx.ellipse(
          baseProj.x,
          baseProj.y,
          (isHighlighted ? 11 : 7) * zoom,
          (isHighlighted ? 5.5 : 3.5) * zoom,
          0,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = hslStr(
          isHighlighted ? activeHue[0] : tokens.muted[0],
          isHighlighted ? activeHue[1] : tokens.muted[1],
          isHighlighted ? activeHue[2] : tokens.muted[2],
          isHighlighted ? 0.78 : 0.34
        );
        ctx.lineWidth = isHighlighted ? 1.4 : 1;
        ctx.stroke();

        // Vertical dotted drop-line from tool beacon to terrain anchor
        const steps = 12;
        for (let s = 1; s < steps; s++) {
          const u = s / steps;
          const dx = baseProj.x + (topProj.x - baseProj.x) * u;
          const dy = baseProj.y + (topProj.y - baseProj.y) * u;
          ctx.beginPath();
          ctx.arc(
            dx,
            dy,
            (isHighlighted ? 1.45 : 1) * Math.min(1.25, zoom),
            0,
            Math.PI * 2
          );
          ctx.fillStyle = hslStr(
            isHighlighted ? activeHue[0] : tokens.muted[0],
            isHighlighted ? activeHue[1] : tokens.muted[1],
            isHighlighted ? activeHue[2] : tokens.muted[2],
            isHighlighted ? 0.8 : 0.36
          );
          ctx.fill();
        }

        // Position DOM tool beacon
        const el = nodeRefs.current[idx];
        if (el) {
          const safeX = clamp(topProj.x, padX, Math.max(padX, width - padX));
          const safeY = clamp(
            topProj.y,
            padTop,
            Math.max(padTop, height - padBottom)
          );
          const scale = clamp(topProj.scale * 0.96, 0.82, 1.3);
          el.style.transform = `translate3d(${safeX.toFixed(1)}px, ${safeY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
          el.style.zIndex = isHighlighted ? "35" : top3.z > 0 ? "25" : "15";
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
  }, [isDay, prefersReducedMotion, tone]);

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
      onPointerLeave={handlePointerLeave}
      className={cn(
        "relative flex h-[390px] w-full select-none flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface/75 sm:h-[440px] lg:h-[470px]",
        !prefersReducedMotion && (isDragging ? "cursor-grabbing" : "cursor-grab")
      )}
      style={{ touchAction: "none" }}
    >
      {/* Subtle atmospheric glow */}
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

      {/* Top Toolbar: Active Domain + Zoom Controls */}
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

      {/* 3D Topographical Terrain Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
      />

      {/* Floating Elevated Tool Beacons */}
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
