"use client";

import React, { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, RefreshCw, SlidersHorizontal } from "lucide-react";
import { useAtmosphere, type SceneOverride, type WeatherOverride } from "@/hooks/useAtmosphere";
import { dispatchCatCommand, useCatSettings } from "@/hooks/useCatSettings";
import { CAT_STATION_ORDER } from "@/data/cat-animations";
import { type CatAnimOverride, type CatMoodOverride } from "@/types/cat";
import { type CatMode } from "@/types/companion";
import { useI18n } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

type DebugTab = "sky" | "cat";

const SCENE_OPTIONS: SceneOverride[] = ["auto", "day", "night"];
const WEATHER_OPTIONS: WeatherOverride[] = [
  "auto",
  "clear",
  "partly-cloudy",
  "cloudy",
  "rain",
  "snow",
  "fog",
  "dusty",
];

const CAT_MODE_OPTIONS: CatMode[] = ["roam", "nap", "off"];
const CAT_MOOD_OPTIONS: CatMoodOverride[] = [
  "auto",
  "playful",
  "sleepy",
  "curious",
  "angry",
  "relaxed",
];
const CAT_ANIM_OPTIONS: CatAnimOverride[] = [
  "auto",
  "idle",
  "sleep",
  "eatRight",
  "yawn",
  "wash",
  "itchRight",
  "meow",
  "hissRight",
  "pawRight",
  "beg",
  "sad",
];

export function SkyDebugMenu(): React.ReactElement {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<DebugTab>("sky");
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

  const {
    settings: catSettings,
    telemetry: catTelemetry,
    setMode: setCatMode,
    setMoodOverride,
    setAnimOverride,
    toggleStation,
    resetAll: resetCatAll,
  } = useCatSettings();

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
          className="absolute bottom-10 right-0 w-72 rounded-ui border border-border bg-surface-elevated p-3.5 text-foreground shadow-sm sm:w-80"
        >
          {/* Header with Sky / Cat tabs */}
          <div className="mb-3 flex items-center justify-between border-b border-border pb-2">
            <div className="flex items-center gap-1 rounded-ui border border-border bg-surface p-0.5">
              {(["sky", "cat"] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={cn(
                    "rounded-[4px] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors",
                    tab === id
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {t(`debug.tabs.${id}`)}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (tab === "sky") {
                  setSceneOverride("auto");
                  setWeatherOverride("auto");
                } else {
                  resetCatAll();
                }
              }}
              className="font-mono text-[11px] text-accent hover:underline"
            >
              {t("debug.resetAuto")}
            </button>
          </div>

          {tab === "sky" ? (
            <>
              {/* Scene selector */}
              <div className="mb-3 space-y-1.5">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {t("debug.skyScene")} ({t(`debug.scenes.${activeScene}`)})
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {SCENE_OPTIONS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setSceneOverride(value)}
                      className={cn(
                        "rounded-ui border px-1.5 py-1 font-mono text-[11px] transition-colors",
                        sceneOverride === value
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-surface text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {t(`debug.scenes.${value}`)}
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
                  {WEATHER_OPTIONS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setWeatherOverride(value)}
                      className={cn(
                        "rounded-ui border px-1.5 py-1 font-mono text-[11px] transition-colors",
                        weatherOverride === value
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-surface text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {t(`debug.weathers.${value}`)}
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
            </>
          ) : (
            <div className="space-y-3">
              {/* Cat Mode */}
              <div className="space-y-1">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {t("debug.cat.mode")}
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {CAT_MODE_OPTIONS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setCatMode(value)}
                      className={cn(
                        "rounded-ui border px-1.5 py-1 font-mono text-[11px] transition-colors",
                        catSettings.mode === value
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-surface text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {t(`cat.modes.${value}`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mood override */}
              <div className="space-y-1">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {t("debug.cat.mood")} ({t(`debug.cat.moods.${catTelemetry.mood}`)})
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {CAT_MOOD_OPTIONS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setMoodOverride(value)}
                      className={cn(
                        "rounded-ui border px-1.5 py-1 font-mono text-[10px] transition-colors",
                        catSettings.moodOverride === value
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-surface text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {t(`debug.cat.moods.${value}`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Activity / animation override */}
              <div className="space-y-1">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {t("debug.cat.activity")}
                </span>
                <div className="grid grid-cols-4 gap-1">
                  {CAT_ANIM_OPTIONS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setAnimOverride(value)}
                      className={cn(
                        "rounded-ui border px-1 py-1 font-mono text-[10px] transition-colors",
                        catSettings.animOverride === value
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-surface text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {t(`debug.cat.anims.${value}`)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Houses / Stations: send cat + toggle visibility */}
              <div className="space-y-1">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {t("debug.cat.stations")}
                </span>
                <div className="grid grid-cols-2 gap-1">
                  {CAT_STATION_ORDER.map((id) => {
                    const enabled = catSettings.enabledStations[id];
                    const isCurrent = catTelemetry.station === id;
                    return (
                      <div key={id} className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => dispatchCatCommand({ type: "GO_STATION", station: id })}
                          disabled={!enabled}
                          className={cn(
                            "flex-1 truncate rounded-ui border px-2 py-1 text-left font-mono text-[10px] transition-colors disabled:opacity-40",
                            isCurrent
                              ? "border-accent bg-accent/15 text-accent"
                              : "border-border bg-surface text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {t(`cat.stations.${id}`)}
                        </button>
                        {id !== "bed" && (
                          <button
                            type="button"
                            onClick={() => toggleStation(id)}
                            aria-label={t("debug.cat.toggleStation")}
                            className="inline-flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-ui border border-border bg-surface text-muted-foreground transition-colors hover:text-foreground"
                          >
                            {enabled ? (
                              <Eye className="h-3 w-3" strokeWidth={1.75} />
                            ) : (
                              <EyeOff className="h-3 w-3 opacity-50" strokeWidth={1.75} />
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-3 gap-1">
                <button
                  type="button"
                  onClick={() => dispatchCatCommand({ type: "TOGGLE_FOLLOW" })}
                  className={cn(
                    "rounded-ui border px-2 py-1 font-mono text-[10px] transition-colors",
                    catTelemetry.state === "FOLLOW_CURSOR"
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-surface text-foreground hover:border-foreground/25"
                  )}
                >
                  {catTelemetry.state === "FOLLOW_CURSOR"
                    ? t("cat.stopFollow")
                    : t("cat.followMe")}
                </button>
                <button
                  type="button"
                  onClick={() => dispatchCatCommand({ type: "PET" })}
                  className="rounded-ui border border-border bg-surface px-2 py-1 font-mono text-[10px] text-foreground transition-colors hover:border-foreground/25"
                >
                  {t("cat.pet")}
                </button>
                <button
                  type="button"
                  onClick={() => dispatchCatCommand({ type: "BELLY" })}
                  className="rounded-ui border border-border bg-surface px-2 py-1 font-mono text-[10px] text-foreground transition-colors hover:border-foreground/25"
                >
                  {t("cat.belly")}
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => dispatchCatCommand({ type: "TOSS_BALL" })}
                  className="rounded-ui border border-border bg-surface px-2 py-1 font-mono text-[10px] text-foreground transition-colors hover:border-foreground/25"
                >
                  {t("cat.tossBall")}
                </button>
                <button
                  type="button"
                  onClick={() => dispatchCatCommand({ type: "OPEN_CHAT" })}
                  className="rounded-ui border border-border bg-surface px-2 py-1 font-mono text-[10px] text-foreground transition-colors hover:border-foreground/25"
                >
                  {t("debug.cat.openChat")}
                </button>
              </div>

              {/* Live telemetry + hint */}
              <div className="space-y-0.5 rounded-ui border border-border bg-surface p-2 font-mono text-[10px] text-muted-foreground">
                <div>
                  {catTelemetry.state} · {catTelemetry.mood} · {catTelemetry.anim}
                </div>
                <div className="opacity-80">{t("cat.liftHint")}</div>
              </div>
            </div>
          )}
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
