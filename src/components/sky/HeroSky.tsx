"use client";

import React, { useEffect, useRef } from "react";
import { skyScenes } from "@/data/sky-scenes";
import { type SkySceneId, type WeatherState } from "@/types/sky";
import { useAtmosphere } from "@/hooks/useAtmosphere";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { BOTTOM_DITHER_MASK_URI } from "@/components/sky/SkyDissolveEdge";
import { WeatherOverlay } from "@/components/sky/WeatherOverlay";
import { CelestialRays } from "@/components/sky/CelestialRays";
import { cn } from "@/lib/cn";

export interface HeroSkyProps {
  /** Override the theme-synced scene */
  scene?: SkySceneId;
  /** Override weather state */
  weather?: WeatherState;
  /** Future drop-in horizon/ground strip right above the dissolve edge */
  horizon?: React.ReactNode;
  /** Hero header content positioned in the permanently clear upper-left sky pocket */
  children?: React.ReactNode;
  className?: string;
}

/** Depth parallax multiplier (px at full cursor offset) per layer id */
function getLayerDepth(id: string): { x: number; y: number } {
  if (id === "day-sun" || id === "night-moon-stars") return { x: 7, y: 5 };
  if (id === "day-far" || id === "night-clouds-back") return { x: 14, y: 7 };
  if (id === "day-cumulus" || id === "night-clouds-frame") return { x: 22, y: 10 };
  if (id === "day-near" || id === "night-mist-1" || id === "night-mist-2") {
    return { x: 30, y: 12 };
  }
  return { x: 0, y: 0 };
}

/**
 * Swap-ready layered pixel-art sky hero with smooth GPU-composited hover parallax.
 * - Updates `--px` / `--py` directly on the section via lerped rAF (zero React re-renders).
 * - Each layer shifts on its own outer wrapper so continuous cloud drift and hover parallax
 *   compose cleanly without jitter or edge gaps.
 */
export function HeroSky({
  scene,
  weather,
  horizon,
  children,
  className,
}: HeroSkyProps): React.ReactElement {
  const sectionRef = useRef<HTMLElement>(null);
  const {
    activeScene: atmosphereScene,
    activeWeather: atmosphereWeather,
    mounted: atmosphereMounted,
  } = useAtmosphere();
  const prefersReducedMotion = useReducedMotion();

  const ready = Boolean(scene && weather) || atmosphereMounted;
  const activeSceneId: SkySceneId = scene ?? atmosphereScene;
  const activeWeather: WeatherState = weather ?? atmosphereWeather;
  const activeScene = skyScenes[activeSceneId];
  const [baseSkyLayer, ...allForegroundLayers] = activeScene.layers;

  // Smooth depth-weighted hover parallax using CSS custom properties (60fps, zero re-renders)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;
    let running = false;

    const animate = (): void => {
      currentX += (targetX - currentX) * 0.065;
      currentY += (targetY - currentY) * 0.065;

      el.style.setProperty("--px", currentX.toFixed(4));
      el.style.setProperty("--py", currentY.toFixed(4));

      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        rafId = window.requestAnimationFrame(animate);
      } else {
        running = false;
      }
    };

    const kick = (): void => {
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(animate);
      }
    };

    const onPointerMove = (e: PointerEvent): void => {
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetX = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      targetY = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      kick();
    };

    const onPointerLeave = (): void => {
      targetX = 0;
      targetY = 0;
      kick();
    };

    el.addEventListener("pointermove", onPointerMove, { passive: true });
    el.addEventListener("pointerleave", onPointerLeave);
    return () => {
      window.cancelAnimationFrame(rafId);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [prefersReducedMotion]);

  // Distinct cloud density per weather state using native palette-matched layers
  const foregroundLayers =
    activeWeather === "clear"
      ? allForegroundLayers.filter(
          (layer) =>
            layer.id === "day-sun" ||
            layer.id === "day-far" ||
            layer.id === "night-moon-stars" ||
            layer.id === "night-clouds-back" ||
            layer.id === "night-mist-1"
        )
      : activeWeather === "partly-cloudy"
        ? allForegroundLayers.filter(
            (layer) => layer.id !== "day-near" && layer.id !== "night-clouds-frame"
          )
        : activeWeather === "cloudy" || activeWeather === "rain" || activeWeather === "fog"
          ? allForegroundLayers.filter(
              (layer) => layer.id !== "day-sun" && layer.id !== "night-moon-stars"
            )
          : allForegroundLayers.filter((layer) => layer.id !== "day-sun");

  const weatherFilterClass =
    activeWeather === "rain"
      ? "brightness-[0.8] saturate-[0.5] contrast-[1.04]"
      : activeWeather === "snow"
        ? "brightness-[0.94] saturate-[0.42] contrast-[0.95]"
        : activeWeather === "fog"
          ? "brightness-[0.92] saturate-[0.38] contrast-[0.88]"
          : activeWeather === "cloudy"
            ? "brightness-[0.82] saturate-[0.52] contrast-[0.96]"
            : activeWeather === "dusty"
              ? "sepia-[0.38] saturate-[0.85] brightness-[0.94]"
              : "";

  return (
    <section
      ref={sectionRef}
      aria-label="Hero"
      data-pixel-surface="true"
      className={cn(
        "relative flex min-h-[76svh] w-full flex-col justify-start overflow-hidden sm:min-h-[76vh] md:min-h-[80vh] md:max-h-[820px] 2xl:max-h-[880px]",
        className
      )}
      style={
        {
          "--px": "0",
          "--py": "0",
        } as React.CSSProperties
      }
    >
      {/* Alpha-masked sky backdrop so bottom pixel dissolve reveals PageAtmosphere seamlessly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          backgroundColor: ready ? activeScene.fallbackBg : "hsl(var(--background))",
          WebkitMaskImage: `${BOTTOM_DITHER_MASK_URI}, linear-gradient(#fff, #fff)`,
          maskImage: `${BOTTOM_DITHER_MASK_URI}, linear-gradient(#fff, #fff)`,
          WebkitMaskPosition: "left bottom, left top",
          maskPosition: "left bottom, left top",
          WebkitMaskSize: "240px 54px, 100% calc(100% - 54px)",
          maskSize: "240px 54px, 100% calc(100% - 54px)",
          WebkitMaskRepeat: "repeat-x, no-repeat",
          maskRepeat: "repeat-x, no-repeat",
        }}
      >
      {/* Layer 0: Full-height sky gradient (waits until theme + overrides hydrate — zero dark-on-light flash) */}
      {ready && baseSkyLayer && (
        <div
          aria-hidden="true"
          data-sky-layer={baseSkyLayer.id}
          className={cn(
            "pointer-events-none absolute inset-0 overflow-hidden transition-[filter] duration-700",
            weatherFilterClass
          )}
        >
          <img
            src={baseSkyLayer.src}
            alt=""
            width={576}
            height={324}
            loading="eager"
            decoding="sync"
            className="pixel-art h-full w-full select-none object-cover"
          />
        </div>
      )}

      {/* Layers 1..N: Celestial & cloud layers with independent hover parallax wrappers */}
      {ready && (
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-[56svh] min-h-[340px] overflow-hidden transition-[filter] duration-700 sm:inset-0 sm:h-full",
          weatherFilterClass
        )}
      >
        {foregroundLayers.map((layer) => {
          const depth = getLayerDepth(layer.id);
          const parallaxStyle: React.CSSProperties = {
            transform: prefersReducedMotion
              ? undefined
              : `translate3d(calc(var(--px, 0) * ${-depth.x}px), calc(var(--py, 0) * ${-depth.y}px), 0) scale(1.06)`,
            willChange: prefersReducedMotion ? undefined : "transform",
          };

          const isDrifting =
            Boolean(layer.driftSeconds && layer.driftSeconds > 0) && !prefersReducedMotion;

          if (!isDrifting) {
            return (
              <div
                key={layer.id}
                data-sky-layer={layer.id}
                className="absolute inset-0"
                style={parallaxStyle}
              >
                <img
                  src={layer.src}
                  alt={layer.alt}
                  width={576}
                  height={324}
                  loading={layer.priority ? "eager" : "lazy"}
                  decoding={layer.priority ? "sync" : "async"}
                  className="pixel-art h-full w-full select-none object-cover object-bottom"
                  style={{ opacity: layer.opacity ?? 1 }}
                />
              </div>
            );
          }

          const animationClass =
            layer.direction === "right" ? "animate-sky-drift-right" : "animate-sky-drift-left";

          return (
            <div
              key={layer.id}
              data-sky-layer={layer.id}
              className="absolute inset-0"
              style={parallaxStyle}
            >
              <div
                className={cn("absolute inset-y-0 left-0 flex h-full w-[200%]", animationClass)}
                style={{
                  animationDuration: `${layer.driftSeconds}s`,
                  opacity: layer.opacity ?? 1,
                }}
              >
                <img
                  src={layer.src}
                  alt=""
                  width={576}
                  height={324}
                  loading="lazy"
                  decoding="async"
                  className="pixel-art h-full w-1/2 select-none object-cover object-bottom"
                />
                <img
                  src={layer.src}
                  alt=""
                  width={576}
                  height={324}
                  loading="lazy"
                  decoding="async"
                  className="pixel-art h-full w-1/2 -scale-x-100 select-none object-cover object-bottom"
                />
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Grounded pixel-art horizon silhouette with gentle parallax */}
      {ready && (
      <div
        aria-hidden="true"
        data-sky-layer="horizon"
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[56svh] min-h-[340px] overflow-hidden transition-[filter] duration-700 sm:inset-0 sm:h-full",
          weatherFilterClass
        )}
      >
        <div
          className="h-full w-full"
          style={{
            transform: prefersReducedMotion
              ? undefined
              : "translate3d(calc(var(--px, 0) * -14px), calc(var(--py, 0) * -4px), 0) scale(1.05)",
            willChange: prefersReducedMotion ? undefined : "transform",
          }}
        >
          {horizon ?? (
            <img
              src={`/sky/horizon/${activeSceneId}.png`}
              alt=""
              width={576}
              height={324}
              loading="eager"
              decoding="sync"
              className="pixel-art absolute inset-0 h-full w-full select-none object-cover object-bottom"
            />
          )}
        </div>
      </div>
      )}

      {/* Volumetric sun/moon rays aligned with the sky & parallax */}
      {ready && <CelestialRays scene={activeSceneId} weather={activeWeather} />}

      {/* Full-hero weather atmosphere (rain/snow/fog/dust) */}
      {ready && <WeatherOverlay weather={activeWeather} />}

      {/* Whisper-light top gradient for navbar + upper-left text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64"
        style={{ background: activeScene.scrimGradient }}
      />
      </div>

      {/* Foreground hero header anchored in the clear upper-left sky pocket */}
      {children && (
        <div className="relative z-10 mx-auto w-full max-w-editorial px-5 pt-24 sm:px-8 sm:pt-28 md:pt-32 lg:px-10">
          {children}
        </div>
      )}
    </section>
  );
}
