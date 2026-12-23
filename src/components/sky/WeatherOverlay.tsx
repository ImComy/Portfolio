"use client";

import React, { useEffect, useRef } from "react";
import { type WeatherState } from "@/types/sky";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface WeatherOverlayProps {
  weather: WeatherState;
}

const GRID_W = 288;
const GRID_H = 162;

/** Deterministic PRNG (mulberry32) so particle placement has zero linear lattice artifacts */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface RainDrop {
  x: number;
  y: number;
  speed: number;
  len: number;
  near: boolean;
}

interface SnowFlake {
  x: number;
  y: number;
  speed: number;
  swayAmp: number;
  f1: number;
  f2: number;
  p1: number;
  p2: number;
  depth: 0 | 1 | 2;
}

interface DustParticle {
  x: number;
  y: number;
  speed: number;
  f1: number;
  phase: number;
  len: number;
  alpha: number;
}

/**
 * Organic pixel-grid weather & atmosphere renderer (`288x162`, `image-rendering: pixelated`).
 * Uses seeded PRNG + multi-harmonic sway so particles never form linear/diagonal patterns.
 */
export function WeatherOverlay({ weather }: WeatherOverlayProps): React.ReactElement | null {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (weather !== "rain" && weather !== "snow" && weather !== "dusty") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rng = createRng(
      weather === "rain" ? 1337 : weather === "snow" ? 4242 : 9001
    );

    const drops: RainDrop[] =
      weather === "rain"
        ? Array.from({ length: 95 }, () => {
            const near = rng() < 0.34;
            return {
              x: rng() * GRID_W,
              y: rng() * GRID_H,
              speed: near ? 2.4 + rng() * 0.8 : 1.5 + rng() * 0.6,
              len: near ? 6 : 4,
              near,
            };
          })
        : [];

    const flakes: SnowFlake[] =
      weather === "snow"
        ? Array.from({ length: 90 }, () => {
            const r = rng();
            const depth: 0 | 1 | 2 = r > 0.85 ? 2 : r > 0.5 ? 1 : 0;
            return {
              x: rng() * GRID_W,
              y: rng() * GRID_H,
              speed: depth === 2 ? 0.48 + rng() * 0.16 : depth === 1 ? 0.3 + rng() * 0.14 : 0.18 + rng() * 0.1,
              swayAmp: depth === 2 ? 0.28 + rng() * 0.14 : depth === 1 ? 0.2 + rng() * 0.12 : 0.12 + rng() * 0.08,
              f1: 0.0009 + rng() * 0.0011,
              f2: 0.0019 + rng() * 0.0015,
              p1: rng() * Math.PI * 2,
              p2: rng() * Math.PI * 2,
              depth,
            };
          })
        : [];

    const dustParticles: DustParticle[] =
      weather === "dusty"
        ? Array.from({ length: 95 }, () => {
            const wisp = rng() < 0.22;
            return {
              x: rng() * GRID_W,
              y: rng() * GRID_H,
              speed: wisp ? 0.9 + rng() * 0.6 : 0.45 + rng() * 0.45,
              f1: 0.001 + rng() * 0.0015,
              phase: rng() * Math.PI * 2,
              len: wisp ? 3 + Math.floor(rng() * 3) : rng() < 0.35 ? 2 : 1,
              alpha: wisp ? 0.35 : 0.24 + rng() * 0.3,
            };
          })
        : [];

    let rafId = 0;
    let lastTime = 0;
    const frameInterval = 1000 / 30;

    const drawFrame = (time: number): void => {
      ctx.clearRect(0, 0, GRID_W, GRID_H);

      if (weather === "rain") {
        for (const d of drops) {
          if (!reduced) {
            d.y += d.speed;
            d.x -= d.speed * 0.22;
            if (d.y > GRID_H) {
              d.y = -d.len;
              d.x = rng() * GRID_W;
            }
            if (d.x < 0) d.x += GRID_W;
          }

          ctx.fillStyle = d.near
            ? "rgba(226, 240, 255, 0.55)"
            : "rgba(186, 210, 240, 0.28)";

          const ix = Math.round(d.x);
          const iy = Math.round(d.y);
          for (let step = 0; step < d.len; step++) {
            const sx = ix - Math.floor(step * 0.25);
            const sy = iy + step;
            if (sy >= 0 && sy < GRID_H) {
              ctx.fillRect((sx + GRID_W) % GRID_W, sy, 1, 1);
            }
          }
        }
      } else if (weather === "snow") {
        for (const f of flakes) {
          if (!reduced) {
            f.y += f.speed;
            const drift =
              Math.sin(time * f.f1 + f.p1) + 0.5 * Math.cos(time * f.f2 + f.p2);
            f.x += drift * f.swayAmp;
            if (f.y > GRID_H + 2) {
              f.y = -3;
              f.x = rng() * GRID_W;
            }
          }

          const ix = Math.round((f.x + GRID_W) % GRID_W);
          const iy = Math.round(f.y);

          if (f.depth === 2) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
            ctx.fillRect(ix, iy - 1, 1, 3);
            ctx.fillRect(ix - 1, iy, 3, 1);
          } else if (f.depth === 1) {
            ctx.fillStyle = "rgba(241, 245, 249, 0.72)";
            ctx.fillRect(ix, iy, 2, 2);
          } else {
            ctx.fillStyle = "rgba(226, 232, 240, 0.45)";
            ctx.fillRect(ix, iy, 1, 1);
          }
        }
      } else if (weather === "dusty") {
        const gust = reduced ? 0 : Math.sin(time * 0.0007) * 0.35 + 0.3;

        for (const p of dustParticles) {
          if (!reduced) {
            p.x += p.speed + gust;
            p.y += Math.sin(time * p.f1 + p.phase) * 0.18;
            if (p.x > GRID_W + 4) {
              p.x = -p.len;
              p.y = rng() * GRID_H;
            }
            if (p.y < 0) p.y += GRID_H;
            if (p.y >= GRID_H) p.y -= GRID_H;
          }

          ctx.fillStyle = `rgba(253, 224, 170, ${p.alpha})`;
          ctx.fillRect(Math.round(p.x), Math.round(p.y), p.len, 1);
        }
      }
    };

    if (reduced) {
      drawFrame(0);
      return;
    }

    const tick = (now: number): void => {
      if (now - lastTime >= frameInterval) {
        lastTime = now;
        drawFrame(now);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [weather, reduced]);

  if (weather === "clear" || weather === "partly-cloudy") return null;

  if (weather === "cloudy") {
    return (
      <div aria-hidden="true" data-weather="cloudy" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(148, 163, 184, 0.24) 0%, rgba(100, 116, 139, 0.14) 55%, rgba(71, 85, 105, 0.22) 100%)",
          }}
        />
      </div>
    );
  }

  if (weather === "fog") {
    return (
      <div aria-hidden="true" data-weather="fog" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(203, 213, 225, 0.16) 0%, rgba(203, 213, 225, 0.28) 58%, rgba(226, 232, 240, 0.46) 100%)",
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              "linear-gradient(180deg, rgba(241, 245, 249, 0) 0%, rgba(241, 245, 249, 0.34) 100%)",
          }}
        />
      </div>
    );
  }

  return (
    <div aria-hidden="true" data-weather={weather} className="pointer-events-none absolute inset-0">
      <div
        className="absolute inset-0"
        style={{
          background:
            weather === "rain"
              ? "linear-gradient(180deg, rgba(15, 23, 42, 0.28) 0%, rgba(30, 41, 59, 0.14) 60%, rgba(15, 23, 42, 0.26) 100%)"
              : weather === "dusty"
                ? "linear-gradient(180deg, rgba(180, 120, 48, 0.22) 0%, rgba(217, 155, 72, 0.2) 55%, rgba(180, 120, 48, 0.36) 100%)"
                : "linear-gradient(180deg, rgba(203, 213, 225, 0.14) 0%, rgba(226, 232, 240, 0.1) 60%, rgba(226, 232, 240, 0.28) 100%)",
        }}
      />
      <canvas
        ref={canvasRef}
        width={GRID_W}
        height={GRID_H}
        className="pixel-art h-full w-full"
      />
    </div>
  );
}
