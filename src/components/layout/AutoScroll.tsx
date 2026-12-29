"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react";
import { cn } from "@/lib/cn";

type ScrollDir = "center" | "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

interface AnchorState {
  x: number;
  y: number;
  dir: ScrollDir;
}

const DEADZONE = 14;

function getDirection(dx: number, dy: number): ScrollDir {
  const horiz = Math.abs(dx) > DEADZONE ? (dx > 0 ? "e" : "w") : "";
  const vert = Math.abs(dy) > DEADZONE ? (dy > 0 ? "s" : "n") : "";
  if (!horiz && !vert) return "center";
  return `${vert}${horiz}` as ScrollDir;
}

/**
 * Custom middle-click autoscroll replacing Chrome/Windows' unstyled native circle.
 * - Renders a sleek, theme-matched anchor disc with directional chevrons lighting up in `--accent`.
 * - Drives smooth `requestAnimationFrame` scrolling in all 8 directions proportional to distance.
 * - Updates `html[data-autoscroll]` so `globals.css` swaps to matching directional Future Cursors.
 */
export function AutoScroll(): React.ReactElement | null {
  const [anchor, setAnchor] = useState<AnchorState | null>(null);
  const anchorRef = useRef<AnchorState | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const stop = (): void => {
      anchorRef.current = null;
      setAnchor(null);
      delete document.documentElement.dataset.autoscroll;
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };

    const tick = (): void => {
      const a = anchorRef.current;
      if (!a) return;

      const dx = pointerRef.current.x - a.x;
      const dy = pointerRef.current.y - a.y;
      const dir = getDirection(dx, dy);

      if (dir !== a.dir) {
        anchorRef.current = { ...a, dir };
        setAnchor(anchorRef.current);
        document.documentElement.dataset.autoscroll = dir;
      }

      const canScrollX =
        document.documentElement.scrollWidth > document.documentElement.clientWidth;
      const speedX =
        canScrollX && Math.abs(dx) > DEADZONE
          ? Math.sign(dx) * Math.pow((Math.abs(dx) - DEADZONE) * 0.14, 1.35)
          : 0;
      const speedY =
        Math.abs(dy) > DEADZONE ? Math.sign(dy) * Math.pow((Math.abs(dy) - DEADZONE) * 0.14, 1.35) : 0;

      if (speedX !== 0 || speedY !== 0) {
        window.scrollBy({ left: speedX, top: speedY, behavior: "instant" as ScrollBehavior });
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    const onMouseDown = (e: MouseEvent): void => {
      if (anchorRef.current) {
        stop();
        if (e.button === 1) e.preventDefault();
        return;
      }

      if (e.button !== 1) return;
      const target = e.target;
      if (target instanceof Element && target.closest("a, button, input, textarea, select")) {
        return;
      }

      e.preventDefault();
      const next: AnchorState = { x: e.clientX, y: e.clientY, dir: "center" };
      anchorRef.current = next;
      pointerRef.current = { x: e.clientX, y: e.clientY };
      setAnchor(next);
      document.documentElement.dataset.autoscroll = "center";
      rafRef.current = window.requestAnimationFrame(tick);
    };

    const onMouseMove = (e: MouseEvent): void => {
      pointerRef.current = { x: e.clientX, y: e.clientY };
    };

    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape" && anchorRef.current) {
        stop();
      }
    };

    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("blur", stop);

    return () => {
      stop();
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("blur", stop);
    };
  }, []);

  if (!anchor) return null;

  const isUp = anchor.dir.includes("n");
  const isDown = anchor.dir.includes("s");
  const isLeft = anchor.dir.includes("w");
  const isRight = anchor.dir.includes("e");

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed z-[80] flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface-elevated/95 text-muted-foreground shadow-lg backdrop-blur-sm"
      style={{
        left: `${anchor.x}px`,
        top: `${anchor.y}px`,
      }}
    >
      <ChevronUp
        className={cn(
          "absolute top-0.5 h-3 w-3 transition-colors",
          isUp ? "text-accent" : "opacity-45"
        )}
        strokeWidth={2.5}
      />
      <ChevronDown
        className={cn(
          "absolute bottom-0.5 h-3 w-3 transition-colors",
          isDown ? "text-accent" : "opacity-45"
        )}
        strokeWidth={2.5}
      />
      <ChevronLeft
        className={cn(
          "absolute left-0.5 h-3 w-3 transition-colors",
          isLeft ? "text-accent" : "opacity-45"
        )}
        strokeWidth={2.5}
      />
      <ChevronRight
        className={cn(
          "absolute right-0.5 h-3 w-3 transition-colors",
          isRight ? "text-accent" : "opacity-45"
        )}
        strokeWidth={2.5}
      />
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full transition-colors",
          anchor.dir === "center" ? "bg-foreground" : "bg-accent"
        )}
      />
    </div>
  );
}

