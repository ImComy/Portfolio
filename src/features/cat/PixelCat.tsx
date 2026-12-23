"use client";

import React, { useEffect, useState } from "react";
import { Cat } from "lucide-react";
import { type CatMode } from "@/types/companion";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useScrollPark } from "@/hooks/useScrollPark";
import { cn } from "@/lib/cn";

const STORAGE_KEY = "imcomy-cat-mode";
const MODES: CatMode[] = ["nap", "roam", "off"];

/**
 * Isolated persistent pixel-cat companion slot.
 * - Outer overlay is strictly `pointer-events-none` so it never blocks text, links, or code.
 * - Supports Roam / Nap / Off toggle (persisted) and automatically parks when scrolled deep
 *   or when `prefers-reduced-motion` is enabled.
 * - Sprite rendering is a clean stub ready for your pixel cat + ball sprite sheet.
 */
export function PixelCat(): React.ReactElement {
  const [mode, setMode] = useState<CatMode>("nap");
  const prefersReducedMotion = useReducedMotion();
  const isParked = useScrollPark(680);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as CatMode | null;
      if (saved && MODES.includes(saved)) {
        setMode(saved);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const cycleMode = (): void => {
    const nextIndex = (MODES.indexOf(mode) + 1) % MODES.length;
    const next = MODES[nextIndex];
    setMode(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const effectiveRoaming = mode === "roam" && !prefersReducedMotion && !isParked;

  return (
    <>
      {/* Isolated sprite layer — never blocks clicks on page content */}
      {mode !== "off" && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 bottom-0 z-30 hidden h-14 overflow-hidden sm:block"
        >
          <div
            className={cn(
              "pixel-art absolute bottom-3 right-28 flex h-6 w-6 items-center justify-center rounded-sm border border-border bg-surface-elevated/90 text-warm transition-transform duration-1000 ease-in-out",
              effectiveRoaming && "-translate-x-24"
            )}
            title="Pixel cat slot"
          >
            {/* Tiny crisp pixel-art cat silhouette (inline SVG, 12x12 grid) */}
            <svg
              viewBox="0 0 12 12"
              width="16"
              height="16"
              shapeRendering="crispEdges"
              className="pixel-art"
            >
              <rect x="2" y="2" width="1" height="2" fill="currentColor" />
              <rect x="7" y="2" width="1" height="2" fill="currentColor" />
              <rect x="2" y="4" width="6" height="4" fill="currentColor" />
              <rect x="3" y="8" width="6" height="2" fill="currentColor" />
              <rect x="9" y="6" width="1" height="3" fill="currentColor" />
              <rect x="3" y="5" width="1" height="1" fill="hsl(var(--background))" />
              <rect x="6" y="5" width="1" height="1" fill="hsl(var(--background))" />
            </svg>
          </div>
        </div>
      )}

      {/* Compact mode toggle button */}
      <button
        type="button"
        onClick={cycleMode}
        aria-label={`Pixel cat mode: ${mode}. Click to switch.`}
        title={`Cat: ${mode} (Roam / Nap / Off)`}
        className="inline-flex h-8 items-center gap-1.5 rounded-ui border border-border bg-surface-elevated/95 px-2.5 font-mono text-[11px] text-muted-foreground backdrop-blur-sm transition-colors hover:border-foreground/25 hover:text-foreground"
      >
        <Cat
          className={cn("h-3.5 w-3.5", mode === "off" ? "opacity-45" : "text-warm")}
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span className="hidden capitalize sm:inline">{mode}</span>
      </button>
    </>
  );
}

