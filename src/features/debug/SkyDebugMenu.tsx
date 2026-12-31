"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Cat,
  ChevronDown,
  CircleDot,
  Cloud,
  CloudFog,
  CloudRain,
  CloudSun,
  Eye,
  EyeOff,
  Heart,
  MessageSquare,
  Moon,
  MousePointer2,
  RefreshCw,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Sun,
  Wind,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAtmosphere, type SceneOverride, type WeatherOverride } from "@/hooks/useAtmosphere";
import { dispatchCatCommand, useCatSettings } from "@/hooks/useCatSettings";
import { CAT_STATIONS, CAT_STATION_ORDER } from "@/data/cat-animations";
import { type CatAnimOverride, type CatMoodOverride } from "@/types/cat";
import { type CatMode } from "@/types/companion";
import { useI18n } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

type DebugTab = "cat" | "sky";

const SCENE_OPTIONS: { id: SceneOverride; Icon: LucideIcon }[] = [
  { id: "auto", Icon: Sparkles },
  { id: "day", Icon: Sun },
  { id: "night", Icon: Moon },
];

const WEATHER_OPTIONS: { id: WeatherOverride; Icon: LucideIcon }[] = [
  { id: "auto", Icon: Sparkles },
  { id: "clear", Icon: Sun },
  { id: "partly-cloudy", Icon: CloudSun },
  { id: "cloudy", Icon: Cloud },
  { id: "rain", Icon: CloudRain },
  { id: "snow", Icon: Snowflake },
  { id: "fog", Icon: CloudFog },
  { id: "dusty", Icon: Wind },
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
  const [isMobile, setIsMobile] = useState(false);
  const [tab, setTab] = useState<DebugTab>("cat");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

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
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = (): void => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onClickOutside = (e: MouseEvent): void => {
      const target = e.target as Node;
      const inTrigger = containerRef.current?.contains(target);
      const inDialog = dialogRef.current?.contains(target);
      if (!inTrigger && !inDialog) {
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

  const currentStation =
    (catTelemetry.station ? CAT_STATIONS[catTelemetry.station] : undefined) ??
    CAT_STATIONS.bed;

  const panel = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-label={t("debug.title")}
      className={cn(
        "overflow-hidden border border-border bg-surface-elevated text-foreground shadow-xl",
        isMobile
          ? "max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-2xl border-b-0 pb-[env(safe-area-inset-bottom)]"
          : "absolute bottom-10 right-0 z-50 w-[332px] rounded-xl rtl:left-0 rtl:right-auto"
      )}
    >
      {isMobile && (
        <div className="flex justify-center bg-nav/70 pb-1 pt-2" aria-hidden="true">
          <span className="h-1 w-9 rounded-full bg-border" />
        </div>
      )}

      {/* Header with Cat / Sky segmented tabs */}
      <div className="flex items-center justify-between border-b border-border bg-nav/70 px-3.5 py-2">
        <div className="flex items-center gap-1 rounded-lg border border-border bg-surface p-0.5">
          {(["cat", "sky"] as const).map((id) => {
            const Icon = id === "cat" ? Cat : CloudSun;
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider transition-colors",
                  active
                    ? "bg-foreground text-background shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-3 w-3" strokeWidth={1.85} aria-hidden="true" />
                <span>{t(`debug.tabs.${id}`)}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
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
            className="font-mono text-[10px] text-muted-foreground transition-colors hover:text-accent"
          >
            {t("debug.resetAuto")}
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={t("audio.close")}
            className="rounded-[4px] p-0.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Dot-grid body */}
      <div className="relative overflow-hidden bg-surface/70 p-3.5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-50 dark:opacity-40"
          style={{
            backgroundImage: "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
            backgroundSize: "16px 16px",
          }}
        />

        {tab === "cat" ? (
          <div className="relative space-y-3.5">
            {/* Companion Status + Mode Pill */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface-elevated/90 px-3 py-2 shadow-sm">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface p-1">
                  <img
                    src={currentStation.src}
                    alt=""
                    aria-hidden="true"
                    width={24}
                    height={24}
                    className="pixel-art h-full w-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-serif text-sm font-medium leading-tight text-foreground">
                    {t(`cat.stations.${currentStation.id}`)}
                  </p>
                  <p className="truncate font-mono text-[10px] text-accent">
                    {t(`debug.cat.moods.${catTelemetry.mood}`)}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center rounded-lg border border-border bg-surface p-0.5">
                {CAT_MODE_OPTIONS.map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setCatMode(value)}
                    className={cn(
                      "rounded-[5px] px-2 py-1 font-mono text-[10px] transition-colors",
                      catSettings.mode === value
                        ? "bg-accent font-medium text-accent-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {t(`cat.modes.${value}`)}
                  </button>
                ))}
              </div>
            </div>

            {/* 4 Primary Practical Actions */}
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => dispatchCatCommand({ type: "PET" })}
                className="flex items-center gap-2 rounded-xl border border-border bg-surface-elevated/90 px-3 py-2 text-left text-xs font-medium text-foreground shadow-sm transition-colors hover:border-accent/50 hover:text-accent rtl:text-right"
              >
                <Heart className="h-3.5 w-3.5 shrink-0 text-warm" strokeWidth={1.85} />
                <span className="truncate">{t("cat.pet")}</span>
              </button>

              <button
                type="button"
                onClick={() => dispatchCatCommand({ type: "TOSS_BALL" })}
                className="flex items-center gap-2 rounded-xl border border-border bg-surface-elevated/90 px-3 py-2 text-left text-xs font-medium text-foreground shadow-sm transition-colors hover:border-accent/50 hover:text-accent rtl:text-right"
              >
                <CircleDot className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.85} />
                <span className="truncate">{t("cat.tossBall")}</span>
              </button>

              <button
                type="button"
                onClick={() => dispatchCatCommand({ type: "TOGGLE_FOLLOW" })}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-medium shadow-sm transition-colors rtl:text-right",
                  catTelemetry.state === "FOLLOW_CURSOR"
                    ? "border-accent bg-accent/15 text-accent"
                    : "border-border bg-surface-elevated/90 text-foreground hover:border-accent/50 hover:text-accent"
                )}
              >
                <MousePointer2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
                <span className="truncate">
                  {catTelemetry.state === "FOLLOW_CURSOR"
                    ? t("cat.stopFollow")
                    : t("cat.followMe")}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  dispatchCatCommand({ type: "OPEN_CHAT" });
                  setOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-border bg-surface-elevated/90 px-3 py-2 text-left text-xs font-medium text-foreground shadow-sm transition-colors hover:border-accent/50 hover:text-accent rtl:text-right"
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.85} />
                <span className="truncate">{t("debug.cat.openChat")}</span>
              </button>
            </div>

            {/* Visual Furniture Spots (with real pixel-art sprites) */}
            <div className="space-y-1.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {t("debug.cat.stations")}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {CAT_STATION_ORDER.map((id) => {
                  const st = CAT_STATIONS[id];
                  const enabled = catSettings.enabledStations[id];
                  const isCurrent = catTelemetry.station === id;
                  return (
                    <div
                      key={id}
                      className={cn(
                        "relative flex flex-col items-center rounded-xl border p-2 transition-colors",
                        isCurrent
                          ? "border-accent bg-accent/10"
                          : "border-border bg-surface-elevated/85",
                        !enabled && "opacity-45"
                      )}
                    >
                      {id !== "bed" && (
                        <button
                          type="button"
                          onClick={() => toggleStation(id)}
                          aria-label={t("debug.cat.toggleStation")}
                          className="absolute right-1 top-1 rounded p-0.5 text-muted-foreground/70 transition-colors hover:text-foreground rtl:left-1 rtl:right-auto"
                        >
                          {enabled ? (
                            <Eye className="h-2.5 w-2.5" strokeWidth={1.75} />
                          ) : (
                            <EyeOff className="h-2.5 w-2.5" strokeWidth={1.75} />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => dispatchCatCommand({ type: "GO_STATION", station: id })}
                        disabled={!enabled}
                        className="flex w-full flex-col items-center gap-1 text-center disabled:cursor-not-allowed"
                      >
                        <img
                          src={st.src}
                          alt=""
                          aria-hidden="true"
                          width={26}
                          height={22}
                          className="pixel-art h-6 w-7 object-contain"
                        />
                        <span
                          className={cn(
                            "w-full truncate font-mono text-[9.5px]",
                            isCurrent ? "font-semibold text-accent" : "text-muted-foreground"
                          )}
                        >
                          {t(`cat.stations.${id}`)}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Collapsible Custom Mood & Pose Overrides */}
            <div className="rounded-xl border border-border bg-surface-elevated/75">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                aria-expanded={showAdvanced}
                className="flex w-full items-center justify-between px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground"
              >
                <span>{t("debug.cat.customOverrides")}</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-200",
                    showAdvanced && "rotate-180"
                  )}
                  strokeWidth={1.75}
                />
              </button>

              {showAdvanced && (
                <div className="space-y-2.5 border-t border-border p-2.5">
                  <div className="space-y-1">
                    <span className="block font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                      {t("debug.cat.mood")}
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {CAT_MOOD_OPTIONS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setMoodOverride(value)}
                          className={cn(
                            "rounded-md border px-1.5 py-1 font-mono text-[10px] transition-colors",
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

                  <div className="space-y-1">
                    <span className="block font-mono text-[9.5px] uppercase tracking-wider text-muted-foreground">
                      {t("debug.cat.activity")}
                    </span>
                    <div className="grid grid-cols-4 gap-1">
                      {CAT_ANIM_OPTIONS.map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setAnimOverride(value)}
                          className={cn(
                            "rounded-md border px-1 py-1 font-mono text-[9.5px] transition-colors",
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
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="relative space-y-3">
            {/* Scene selector */}
            <div className="space-y-1.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {t("debug.skyScene")} · {t(`debug.scenes.${activeScene}`)}
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {SCENE_OPTIONS.map(({ id, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSceneOverride(id)}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 font-mono text-[11px] shadow-sm transition-colors",
                      sceneOverride === id
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border bg-surface-elevated/90 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
                    <span>{t(`debug.scenes.${id}`)}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Weather selector */}
            <div className="space-y-1.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                {t("debug.weather")} · {t(`debug.weathers.${activeWeather}`)}
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {WEATHER_OPTIONS.map(({ id, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setWeatherOverride(id)}
                    className={cn(
                      "flex flex-col items-center gap-1 rounded-xl border px-1.5 py-2 font-mono text-[9.5px] shadow-sm transition-colors",
                      weatherOverride === id
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border bg-surface-elevated/90 text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span className="w-full truncate text-center">
                      {t(`debug.weathers.${id}`)}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Weather Location Bar */}
            <div className="flex items-center justify-between rounded-xl border border-border bg-surface-elevated/90 px-3 py-2 font-mono text-[10px] text-muted-foreground shadow-sm">
              <span className="truncate">
                {telemetry
                  ? `${telemetry.city}${telemetry.country ? `, ${telemetry.country}` : ""} · ${telemetry.rawLabel}`
                  : t("debug.fetching")}
              </span>
              <button
                type="button"
                onClick={handleRefresh}
                aria-label={t("debug.refreshLabel")}
                className="shrink-0 rounded p-1 text-foreground transition-opacity hover:opacity-75"
              >
                <RefreshCw
                  className={cn("h-3 w-3", refreshing && "animate-spin")}
                  strokeWidth={1.75}
                />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div ref={containerRef} className="relative">
      {open &&
        (isMobile && typeof document !== "undefined"
          ? createPortal(
              <div
                className="fixed inset-0 z-50 flex items-end justify-center bg-scrim/55 backdrop-blur-[2px]"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setOpen(false);
                }}
              >
                {panel}
              </div>,
              document.body
            )
          : panel)}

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
