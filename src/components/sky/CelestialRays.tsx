"use client";

import React from "react";
import { type SkySceneId, type WeatherState } from "@/types/sky";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

export interface CelestialRaysProps {
  scene: SkySceneId;
  weather: WeatherState;
}

/**
 * Volumetric sun/moon crepuscular rays originating from the celestial anchor
 * in the upper-right sky (sun in `day`, crescent moon in `night`).
 *
 * - Responds smoothly to HeroSky's `--px` / `--py` hover parallax.
 * - Softens/dims automatically under `cloudy`, `rain`, or `fog`, and turns
 *   warmer/hazy during `dusty`.
 * - Zero heavy shaders; strictly GPU-composited opacity & transform.
 */
export function CelestialRays({
  scene,
  weather,
}: CelestialRaysProps): React.ReactElement | null {
  const reduced = useReducedMotion();

  // Hide shafts when sun/moon is completely veiled by overcast/rain/fog
  if (weather === "cloudy" || weather === "rain" || weather === "fog") {
    return null;
  }

  const isDay = scene === "day";
  const isDusty = weather === "dusty";
  const isPartly = weather === "partly-cloudy";

  // Anchor coordinates aligned to the sun / crescent moon inside the sky layers
  const originX = isDay ? "77%" : "57%";
  const originY = isDay ? "23%" : "44%";

  const baseOpacity = isDay
    ? isDusty
      ? 0.24
      : isPartly
        ? 0.22
        : 0.18
    : isPartly
      ? 0.14
      : 0.16;

  // Color harmonized directly to the scene palette (day cream-gold / night pale silver-blue)
  const rayColor = isDay
    ? isDusty
      ? "rgba(255, 224, 168, 0.55)"
      : "rgba(255, 248, 220, 0.52)"
    : "rgba(186, 214, 255, 0.42)";

  const haloColor = isDay
    ? isDusty
      ? "rgba(255, 214, 140, 0.30)"
      : "rgba(255, 246, 214, 0.28)"
    : "rgba(148, 190, 255, 0.22)";

  const rayAngles = isDay ? [-26, -12, 4, 22] : [-20, -4, 14];

  return (
    <div
      aria-hidden="true"
      data-sky-layer="celestial-rays"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700",
        isDay ? "mix-blend-screen" : "mix-blend-screen"
      )}
      style={{
        opacity: baseOpacity,
        transform: reduced
          ? undefined
          : "translate3d(calc(var(--px, 0) * -6px), calc(var(--py, 0) * -4px), 0)",
        willChange: reduced ? undefined : "transform",
      }}
    >
      {/* Soft radial bloom around the sun/moon */}
      <div
        className={cn("absolute -translate-x-1/2 -translate-y-1/2 rounded-full", !reduced && "animate-ray-breathe")}
        style={{
          left: originX,
          top: originY,
          width: isDay ? "420px" : "300px",
          height: isDay ? "420px" : "300px",
          background: `radial-gradient(circle, ${haloColor} 0%, transparent 68%)`,
        }}
      />

      {/* Directional angled crepuscular beams */}
      {rayAngles.map((angle, idx) => (
        <div
          key={angle}
          className={cn("absolute origin-top", !reduced && "animate-ray-breathe")}
          style={{
            left: originX,
            top: originY,
            width: idx % 2 === 0 ? "110px" : "70px",
            height: "120%",
            marginLeft: idx % 2 === 0 ? "-55px" : "-35px",
            transform: `rotate(${angle}deg)`,
            animationDelay: `${idx * 1.4}s`,
            background: `linear-gradient(180deg, ${rayColor} 0%, transparent 82%)`,
            filter: "blur(10px)",
          }}
        />
      ))}
    </div>
  );
}

