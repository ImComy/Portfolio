import React from "react";
import { cn } from "@/lib/cn";

export interface SkyDissolveEdgeProps {
  className?: string;
}

/**
 * Deterministic 4x4 Bayer-like micro-dither combined with subtle horizontal noise
 * so the sky dissolves organically into `hsl(var(--background))` using fine 3px pixels
 * (never chunky or visibly repetitive blocks).
 */
const TILE_W = 240;
const TILE_H = 54;
const PX = 3;

function hash2d(x: number, y: number): number {
  let n = (x * 374761393 + y * 668265263) | 0;
  n = ((n ^ (n >> 13)) * 1274126177) | 0;
  return ((n ^ (n >> 16)) >>> 0) / 4294967295;
}

function buildDitherRects(): { x: number; y: number; w: number; h: number }[] {
  const rects: { x: number; y: number; w: number; h: number }[] = [];
  const cols = TILE_W / PX;
  const rows = TILE_H / PX;

  for (let r = 0; r < rows; r++) {
    // Smooth eased ramp from 0 (top/transparent) -> 1 (bottom/solid)
    const t = r / (rows - 1);
    const wave = (col: number): number =>
      Math.sin((col / cols) * Math.PI * 2) * 0.08 +
      Math.sin((col / cols) * Math.PI * 4 + 1.3) * 0.04;

    if (r >= rows - 2) {
      rects.push({ x: 0, y: r * PX, w: TILE_W, h: PX });
      continue;
    }

    let runStart: number | null = null;
    for (let c = 0; c < cols; c++) {
      const probability = Math.pow(Math.max(0, t + wave(c)), 1.55);
      const fill = hash2d(c, r) < probability;

      if (fill && runStart === null) {
        runStart = c;
      } else if (!fill && runStart !== null) {
        rects.push({
          x: runStart * PX,
          y: r * PX,
          w: (c - runStart) * PX,
          h: PX,
        });
        runStart = null;
      }
    }

    if (runStart !== null) {
      rects.push({
        x: runStart * PX,
        y: r * PX,
        w: (cols - runStart) * PX,
        h: PX,
      });
    }
  }

  return rects;
}

const DITHER_RECTS = buildDitherRects();

function buildInvertedMaskRects(): { x: number; y: number; w: number; h: number }[] {
  const rects: { x: number; y: number; w: number; h: number }[] = [];
  const cols = TILE_W / PX;
  const rows = TILE_H / PX;

  for (let r = 0; r < rows; r++) {
    const t = (rows - 1 - r) / (rows - 1);
    const wave = (col: number): number =>
      Math.sin((col / cols) * Math.PI * 2) * 0.08 +
      Math.sin((col / cols) * Math.PI * 4 + 1.3) * 0.04;

    if (r <= 1) {
      rects.push({ x: 0, y: r * PX, w: TILE_W, h: PX });
      continue;
    }
    if (r >= rows - 2) continue;

    let runStart: number | null = null;
    for (let c = 0; c < cols; c++) {
      const probability = Math.pow(Math.max(0, t + wave(c)), 1.55);
      const fill = hash2d(c, rows - 1 - r) < probability;

      if (fill && runStart === null) {
        runStart = c;
      } else if (!fill && runStart !== null) {
        rects.push({
          x: runStart * PX,
          y: r * PX,
          w: (c - runStart) * PX,
          h: PX,
        });
        runStart = null;
      }
    }

    if (runStart !== null) {
      rects.push({
        x: runStart * PX,
        y: r * PX,
        w: (cols - runStart) * PX,
        h: PX,
      });
    }
  }

  return rects;
}

function rectsToMaskDataUri(rects: { x: number; y: number; w: number; h: number }[]): string {
  const body = rects
    .map((r) => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="#fff"/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${TILE_W}" height="${TILE_H}" shape-rendering="crispEdges">${body}</svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

/** Alpha CSS masks so sky bands dissolve into PageAtmosphere without blocking cursor light. */
export const TOP_DITHER_MASK_URI = rectsToMaskDataUri(DITHER_RECTS);
export const BOTTOM_DITHER_MASK_URI = rectsToMaskDataUri(buildInvertedMaskRects());

export function SkyDissolveEdge({ className }: SkyDissolveEdgeProps): React.ReactElement {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pixel-art pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[54px] w-full",
        className
      )}
    >
      <svg
        className="block h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        <defs>
          <pattern
            id="sky-fine-dither"
            width={TILE_W}
            height={TILE_H}
            patternUnits="userSpaceOnUse"
          >
            {DITHER_RECTS.map((rect, idx) => (
              <rect
                key={idx}
                x={rect.x}
                y={rect.y}
                width={rect.w}
                height={rect.h}
                fill="hsl(var(--background))"
              />
            ))}
          </pattern>
        </defs>
        <rect x="0" y="0" width="100%" height="100%" fill="url(#sky-fine-dither)" />
      </svg>
    </div>
  );
}
