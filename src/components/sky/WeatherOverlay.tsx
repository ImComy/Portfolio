"use client";

import React, { useEffect, useRef } from "react";
import { type WeatherState } from "@/types/sky";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export interface WeatherOverlayProps {
  weather: WeatherState;
}

const GRID_W = 288;
const GRID_H = 162;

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
  phase: number;
  size: 1 | 2;
}

/**
 * Pixel-grid weather canvas (`288x162` scaled with `image-rendering: pixelated`).
 * Renders distinct, atmospheric rain, snow, or drifting mist without extreme-weather
 * strobes or heavy CPU cost. Pauses cleanly under `prefers-reduced-motion`.
 */
export function WeatherOverlay({ weather }: WeatherOverlayProps): React.ReactElement | null {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (weather !== "rain" && weather !== "snow") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const drops: RainDrop[] =
      weather === "rain"
        ? Array.from({ length: 95 }, (_, i) => {
            const near = i % 3 === 0;
            return {
              x: (i * 19.7) % GRID_W,
              y: (i * 23.3) % GRID_H,
              speed: near ? 2.6 + (i % 4) * 0.25 : 1.7 + (i % 3) * 0.2,
              len: near ? 6 : 4,
              near,
            };
          })
        : [];

    const flakes: SnowFlake[] =
      weather === "snow"
        ? Array.from({ length: 78 }, (_, i) => ({
            x: (i * 17.3) % GRID_W,
            y: (i * 29.1) % GRID_H,
            speed: i % 3 === 0 ? 0.42 : 0.26,
            phase: i * 0.7,
            size: i % 4 === 0 ? 2 : 1,
          }))
        : [];

    let rafId = 0;
    let lastTime = 0;
    const frameInterval = 1000 / 30; // Calm 30fps cap

    const drawFrame = (time: number): void => {
      ctx.clearRect(0, 0, GRID_W, GRID_H);

      if (weather === "rain") {
        for (const d of drops) {
          if (!reduced) {
            d.y += d.speed;
            d.x -= d.speed * 0.22;
            if (d.y > GRID_H) {
              d.y = -d.len;
              d.x = (d.x + GRID_W) % GRID_W;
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
            f.x += Math.sin(time * 0.0012 + f.phase) * 0.14;
            if (f.y > GRID_H) {
              f.y = -2;
              f.x = (f.x + GRID_W) % GRID_W;
            }
          }

          ctx.fillStyle = f.size === 2 ? "rgba(248, 250, 252, 0.85)" : "rgba(226, 232, 240, 0.58)";
          ctx.fillRect(Math.round((f.x + GRID_W) % GRID_W), Math.round(f.y), f.size, f.size);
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

  if (weather === "clear") return null;

  if (weather === "fog") {
    return (
      <div aria-hidden="true" data-weather="fog" className="pointer-events-none absolute inset-0">
        {/* Layered misty veil softening lower clouds and horizon */}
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
      {/* Subtle atmospheric veil */}
      <div
        className="absolute inset-0"
        style={{
          background:
            weather === "rain"
              ? "linear-gradient(180deg, rgba(15, 23, 42, 0.28) 0%, rgba(30, 41, 59, 0.14) 60%, rgba(15, 23, 42, 0.26) 100%)"
              : "linear-gradient(180deg, rgba(203, 213, 225, 0.14) 0%, rgba(226, 232, 240, 0.08) 60%, rgba(226, 232, 240, 0.22) 100%)",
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
