"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { useAtmosphere } from "@/hooks/useAtmosphere";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { getAtmospherePalette } from "@/lib/atmosphere-palette";
import { cn } from "@/lib/cn";

interface FloatingParticle {
  id: number;
  left: number;
  top: number;
  size: number;
  driftX: number;
  duration: number;
  delay: number;
  twinkleDur: number;
  twinkleMin: number;
  twinkleMax: number;
  glow: boolean;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildParticles(count: number, seed: number, isDay: boolean): FloatingParticle[] {
  const rng = mulberry32(seed);
  return Array.from({ length: count }, (_, id) => {
    const bright = rng() > 0.78;
    const duration = isDay ? 60 + rng() * 55 : 55 + rng() * 55;
    const size = isDay
      ? bright
        ? 3.0 + rng() * 2.2
        : 1.6 + rng() * 1.6
      : bright
        ? 2.2 + rng() * 1.3
        : 0.9 + rng() * 1.4;

    return {
      id,
      left: rng() * 100,
      top: rng() * 100,
      size,
      driftX: (rng() - 0.5) * 64,
      duration,
      delay: -(rng() * duration),
      twinkleDur: 5.5 + rng() * 5.5,
      twinkleMin: bright ? 0.42 : 0.18,
      twinkleMax: bright ? (isDay ? 0.56 : 0.92) : isDay ? 0.34 : 0.62,
      glow: bright,
    };
  });
}

/**
 * Clean, unified viewport-fixed ambient layer:
 * 1. Instant, compact weather-matched cursor light lantern (blends naturally over section glows).
 * 2. Calm, continuously drifting stars (night) or weather-matched motes (day).
 *
 * Note: Broad dual-color section glow pools live in the scrollable document flow (e.g. `HomeView`)
 * so they stay anchored to specific sections rather than sticking to the viewport.
 */
export function PageAtmosphere(): React.ReactElement {
  const { activeScene, activeWeather } = useAtmosphere();
  const reduced = useReducedMotion();
  const cursorRef = useRef<HTMLDivElement>(null);

  const isDay = activeScene === "day";
  const palette = getAtmospherePalette(activeScene, activeWeather);

  const nightStars = useMemo(() => buildParticles(96, 1337042, false), []);
  const dayMotes = useMemo(() => buildParticles(48, 20260417, true), []);
  const particles = isDay ? dayMotes : nightStars;

  useEffect(() => {
    const el = cursorRef.current;
    if (!el || reduced) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let visible = false;

    const onPointerMove = (e: PointerEvent): void => {
      el.style.setProperty("--mx", `${e.clientX}px`);
      el.style.setProperty("--my", `${e.clientY}px`);
      if (!visible) {
        visible = true;
        el.style.opacity = "1";
      }
    };

    const onPointerLeave = (): void => {
      visible = false;
      el.style.opacity = "0";
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, [reduced]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Instant, compact cursor light that blends naturally over section lighting */}
      {!reduced && (
        <div
          ref={cursorRef}
          className="absolute inset-0 transition-opacity duration-300"
          style={
            {
              opacity: 0,
              "--mx": "50vw",
              "--my": "50vh",
            } as React.CSSProperties
          }
        >
          <div
            className="absolute h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              left: "var(--mx)",
              top: "var(--my)",
              background: `radial-gradient(circle, ${palette.cursorCore} 0%, ${palette.cursorOuter} 40%, transparent 72%)`,
              willChange: "left, top",
            }}
          />
        </div>
      )}

      {/* Layer 3: Calm rising stars (night) / subtle sunlit or mist motes (day) */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{ opacity: palette.particleLayerOpacity }}
      >
        {particles.map((p) => (
          <span
            key={`${activeScene}-${p.id}`}
            className={cn(
              "absolute block rounded-full",
              !reduced && "animate-ambient-float"
            )}
            style={
              {
                left: `${p.left}%`,
                top: reduced ? `${p.top}%` : "0%",
                width: `${p.size}px`,
                height: `${p.size}px`,
                "--drift-x": `${p.driftX.toFixed(1)}px`,
                animationDuration: `${p.duration.toFixed(2)}s`,
                animationDelay: `${p.delay.toFixed(2)}s`,
              } as React.CSSProperties
            }
          >
            <span
              className={cn(
                "block h-full w-full rounded-full transition-colors duration-700",
                palette.particleClass,
                !reduced && "animate-ambient-twinkle"
              )}
              style={
                {
                  "--twinkle-min": p.twinkleMin.toFixed(2),
                  "--twinkle-max": p.twinkleMax.toFixed(2),
                  animationDuration: `${p.twinkleDur.toFixed(2)}s`,
                  animationDelay: `${(p.delay * 0.4).toFixed(2)}s`,
                  opacity: reduced ? p.twinkleMax * 0.75 : undefined,
                  boxShadow: p.glow ? palette.particleGlow : undefined,
                  filter: isDay ? "blur(0.4px)" : undefined,
                } as React.CSSProperties
              }
            />
          </span>
        ))}
      </div>
    </div>
  );
}
