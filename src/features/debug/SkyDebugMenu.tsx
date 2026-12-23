"use client";

import React, { useEffect, useRef, useState } from "react";
import { RefreshCw, SlidersHorizontal } from "lucide-react";
import { useAtmosphere, type SceneOverride, type WeatherOverride } from "@/hooks/useAtmosphere";
import { useI18n } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

const SCENE_OPTIONS: { value: SceneOverride; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "day", label: "Day" },
  { value: "night", label: "Night" },
];

const WEATHER_OPTIONS: { value: WeatherOverride; label: string }[] = [
  { value: "auto", label: "Auto" },
  { value: "clear", label: "Clear" },
  { value: "partly-cloudy", label: "Partly" },
  { value: "cloudy", label: "Cloudy" },
  { value: "rain", label: "Rain" },
  { value: "snow", label: "Snow" },
  { value: "fog", label: "Fog" },
  { value: "dusty", label: "Dusty" },
];

export function SkyDebugMenu(): React.ReactElement {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    activeScene,
    activeWeather,
    sceneOverride,
    weatherOverride,
    telemetry,
    setSceneOverride,
    setWeatherOverride,
    refreshWeather,
  } = useAtmosphere();

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent): void => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent): void => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  const handleRefresh = async (): Promise<void> => {
    setRefreshing(true);
    await refreshWeather();
    setRefreshing(false);
  };

  return (
    <div ref={containerRef} className="relative">
      {open && (
        <div
          role="dialog"
          aria-label={t("debug.title")}
          className="absolute bottom-10 right-0 w-72 rounded-ui border border-border bg-surface-elevated p-3.5 text-foreground shadow-sm"
        >
          <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
            <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {t("debug.title")}
            </span>
            <button
              type="button"
              onClick={() => {
                setSceneOverride("auto");
                setWeatherOverride("auto");
              }}
              className="font-mono text-[11px] text-accent hover:underline"
            >
              {t("debug.resetAuto")}
            </button>
          </div>

          {/* Scene selector */}
          <div className="mb-3 space-y-1.5">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {t("debug.skyScene")} ({t(`debug.scenes.${activeScene}`)})
            </span>
            <div className="grid grid-cols-3 gap-1">
              {SCENE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSceneOverride(opt.value)}
                  className={cn(
                    "rounded-ui border px-1.5 py-1 font-mono text-[11px] transition-colors",
                    sceneOverride === opt.value
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-surface text-muted-foreground hover:text-foreground"
                  )}
                >
                  {t(`debug.scenes.${opt.value}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Weather selector */}
          <div className="mb-3 space-y-1.5">
            <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
              {t("debug.weather")} ({t(`debug.weathers.${activeWeather}`)})
            </span>
            <div className="grid grid-cols-4 gap-1">
              {WEATHER_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setWeatherOverride(opt.value)}
                  className={cn(
                    "rounded-ui border px-1.5 py-1 font-mono text-[11px] transition-colors",
                    weatherOverride === opt.value
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-surface text-muted-foreground hover:text-foreground"
                  )}
                >
                  {t(`debug.weathers.${opt.value}`)}
                </button>
              ))}
            </div>
          </div>

          {/* Live API Telemetry */}
          <div className="space-y-1 rounded-ui border border-border bg-surface p-2 font-mono text-[10px] text-muted-foreground">
            <div className="flex items-center justify-between">
              <span>
                {telemetry
                  ? `${telemetry.city}${telemetry.country ? `, ${telemetry.country}` : ""} (${telemetry.source})`
                  : t("debug.fetching")}
              </span>
              <button
                type="button"
                onClick={handleRefresh}
                aria-label={t("debug.refreshLabel")}
                className="text-foreground transition-opacity hover:opacity-75"
              >
                <RefreshCw
                  className={cn("h-3 w-3", refreshing && "animate-spin")}
                  strokeWidth={1.75}
                />
              </button>
            </div>
            {telemetry && (
              <div>
                WMO {telemetry.rawWmoCode ?? "—"}: {telemetry.rawLabel}
              </div>
            )}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={t("debug.toggleLabel")}
        title={t("debug.title")}
        className="inline-flex h-8 items-center gap-1.5 rounded-ui border border-border bg-surface-elevated/95 px-2.5 font-mono text-[11px] text-muted-foreground backdrop-blur-sm transition-colors hover:border-foreground/25 hover:text-foreground"
      >
        <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        <span className="hidden sm:inline">{t("debug.button")}</span>
      </button>
    </div>
  );
}

