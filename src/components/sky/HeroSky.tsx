"use client";

import React from "react";
import { skyScenes } from "@/data/sky-scenes";
import { type SkySceneId, type WeatherState } from "@/types/sky";
import { useAtmosphere } from "@/hooks/useAtmosphere";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { SkyDissolveEdge } from "@/components/sky/SkyDissolveEdge";
import { WeatherOverlay } from "@/components/sky/WeatherOverlay";
import { cn } from "@/lib/cn";

export interface HeroSkyProps {
  /** Override the theme-synced scene (e.g., "dawn" or "dusk") */
  scene?: SkySceneId;
  /** Future weather overlay slot (clear | rain | snow | fog) */
  weather?: WeatherState;
  /** Future drop-in horizon/ground strip right above the dissolve edge */
  horizon?: React.ReactNode;
  /** Hero header content positioned in the permanently clear upper-left sky pocket */
  children?: React.ReactNode;
  className?: string;
}

/**
 * Swap-ready layered pixel-art sky hero.
 * - Base sky gradient layer (`layers[0]`) fills 100% of the hero height so there is never
 *   a horizontal color seam on tall mobile viewports.
 * - Cloud/celestial layers (`layers[1..]`) are anchored to the bottom on mobile and full-bleed
 *   on desktop, each tagged with `data-sky-layer` for future per-layer hover/scroll animations.
 */
export function HeroSky({
  scene,
  weather,
  horizon,
  children,
  className,
}: HeroSkyProps): React.ReactElement {
  const { activeScene: atmosphereScene, activeWeather: atmosphereWeather } = useAtmosphere();
  const prefersReducedMotion = useReducedMotion();

  const activeSceneId: SkySceneId = scene ?? atmosphereScene;
  const activeWeather: WeatherState = weather ?? atmosphereWeather;
  const activeScene = skyScenes[activeSceneId];
  const [baseSkyLayer, ...allForegroundLayers] = activeScene.layers;

  // Distinct cloud density per weather state using native palette-matched layers:
  // - clear: open sky with sun/wisps (Day) or moon/stars + low clouds (Night)
  // - partly-cloudy: scattered/mid clouds (cumulus / back clouds, sun/moon still visible)
  // - cloudy / rain / snow / fog / dusty: full cloud layers (sun/moon veiled)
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
      aria-label="Hero"
      data-pixel-surface="true"
      className={cn(
        "relative flex min-h-[82svh] w-full flex-col justify-start overflow-hidden sm:min-h-[76vh] md:min-h-[80vh] md:max-h-[820px]",
        className
      )}
      style={{ backgroundColor: activeScene.fallbackBg }}
    >
      {/* Layer 0: Full-height sky gradient (seamless from top to bottom on every screen size) */}
      {baseSkyLayer && (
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

      {/* Layers 1..N: Celestial & cloud layers anchored to bottom on mobile, full-bleed on desktop */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-[56svh] min-h-[340px] overflow-hidden transition-[filter] duration-700 sm:inset-0 sm:h-full",
          weatherFilterClass
        )}
      >
        {foregroundLayers.map((layer) => {
          const isDrifting =
            Boolean(layer.driftSeconds && layer.driftSeconds > 0) && !prefersReducedMotion;

          if (!isDrifting) {
            return (
              <img
                key={layer.id}
                data-sky-layer={layer.id}
                src={layer.src}
                alt={layer.alt}
                width={576}
                height={324}
                loading={layer.priority ? "eager" : "lazy"}
                decoding={layer.priority ? "sync" : "async"}
                className="pixel-art absolute inset-0 h-full w-full select-none object-cover object-bottom"
                style={{ opacity: layer.opacity ?? 1 }}
              />
            );
          }

          const animationClass =
            layer.direction === "right" ? "animate-sky-drift-right" : "animate-sky-drift-left";

          return (
            <div
              key={layer.id}
              data-sky-layer={layer.id}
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
          );
        })}

        {/* Optional future horizon / ground strip */}
      </div>

      {/* Grounded pixel-art horizon silhouette across all scenes & weather states */}
      <div
        aria-hidden="true"
        data-sky-layer="horizon"
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[56svh] min-h-[340px] overflow-hidden transition-[filter] duration-700 sm:inset-0 sm:h-full",
          weatherFilterClass
        )}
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

      {/* Full-hero weather atmosphere (rain/snow/fog/dust) */}
      <WeatherOverlay weather={activeWeather} />

      {/* Whisper-light top gradient for navbar + upper-left text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-64"
        style={{ background: activeScene.scrimGradient }}
      />

      {/* Foreground hero header anchored in the clear upper-left sky pocket */}
      {children && (
        <div className="relative z-10 mx-auto w-full max-w-editorial px-5 pt-24 sm:px-8 sm:pt-28 md:pt-32 lg:px-10">
          {children}
        </div>
      )}

      {/* Fine organic pixel dissolve into page surface */}
      <SkyDissolveEdge />
    </section>
  );
}
