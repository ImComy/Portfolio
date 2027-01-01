"use client";

import { useCallback, useEffect, useState } from "react";
import { type CatMode } from "@/types/companion";
import {
  type CatAnimOverride,
  type CatMoodOverride,
  type CatStationId,
  type CatTelemetry,
} from "@/types/cat";

const STORAGE_KEY = "imcomy-cat-settings-v4";
const SYNC_EVENT = "imcomy-cat-sync";
const ACTION_EVENT = "imcomy-cat-action";

export interface CatSettings {
  mode: CatMode;
  moodOverride: CatMoodOverride;
  animOverride: CatAnimOverride;
  enabledStations: Record<CatStationId, boolean>;
}

export type CatCommand =
  | { type: "GO_STATION"; station: CatStationId }
  | { type: "TOSS_BALL" }
  | { type: "OPEN_CHAT" }
  | { type: "TOGGLE_FOLLOW" }
  | { type: "PET" }
  | { type: "BELLY" }
  | { type: "MUSIC_PLAY" }
  | { type: "MUSIC_PAUSE" }
  | { type: "FLOWER_SNITCH" };

const DEFAULT_SETTINGS: CatSettings = {
  mode: "roam",
  moodOverride: "auto",
  animOverride: "auto",
  enabledStations: {
    bed: true,
    bedGreen: true,
    bowl: true,
    water: true,
    ball: true,
    yarn: true,
  },
};

let memorySettings: CatSettings | null = null;
let memoryTelemetry: CatTelemetry = {
  state: "AT_STATION",
  mood: "relaxed",
  anim: "idle",
  station: "bed",
};

function readSettings(): CatSettings {
  if (memorySettings) return memorySettings;
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<CatSettings>;
    return {
      mode: parsed.mode === "nap" || parsed.mode === "roam" || parsed.mode === "off"
        ? parsed.mode
        : DEFAULT_SETTINGS.mode,
      moodOverride: parsed.moodOverride ?? "auto",
      animOverride: parsed.animOverride ?? "auto",
      enabledStations: {
        ...DEFAULT_SETTINGS.enabledStations,
        ...(parsed.enabledStations ?? {}),
        bed: true, // Home bed is always available
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function writeSettings(next: CatSettings): void {
  memorySettings = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }));
}

export function publishCatTelemetry(telemetry: CatTelemetry): void {
  memoryTelemetry = telemetry;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("imcomy-cat-telemetry", { detail: telemetry }));
  }
}

export function dispatchCatCommand(cmd: CatCommand): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<CatCommand>(ACTION_EVENT, { detail: cmd }));
  }
}

export function subscribeCatCommands(handler: (cmd: CatCommand) => void): () => void {
  const listener = (e: Event): void => {
    const ce = e as CustomEvent<CatCommand>;
    if (ce.detail) handler(ce.detail);
  };
  window.addEventListener(ACTION_EVENT, listener);
  return () => window.removeEventListener(ACTION_EVENT, listener);
}

/**
 * Shared reactive settings hook syncing `PixelCat` and `SkyDebugMenu` in real time.
 */
export function useCatSettings() {
  const [settings, setSettings] = useState<CatSettings>(DEFAULT_SETTINGS);
  const [telemetry, setTelemetry] = useState<CatTelemetry>(memoryTelemetry);

  useEffect(() => {
    setSettings(readSettings());

    const onSync = (e: Event): void => {
      const ce = e as CustomEvent<CatSettings>;
      if (ce.detail) setSettings(ce.detail);
    };
    const onTelemetry = (e: Event): void => {
      const ce = e as CustomEvent<CatTelemetry>;
      if (ce.detail) setTelemetry(ce.detail);
    };

    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener("imcomy-cat-telemetry", onTelemetry);
    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener("imcomy-cat-telemetry", onTelemetry);
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<CatSettings>): void => {
    const current = readSettings();
    writeSettings({ ...current, ...patch });
  }, []);

  const setMode = useCallback((mode: CatMode): void => {
    const current = readSettings();
    writeSettings({ ...current, mode });
  }, []);

  const setMoodOverride = useCallback((moodOverride: CatMoodOverride): void => {
    const current = readSettings();
    writeSettings({ ...current, moodOverride });
  }, []);

  const setAnimOverride = useCallback((animOverride: CatAnimOverride): void => {
    const current = readSettings();
    writeSettings({ ...current, animOverride });
  }, []);

  const toggleStation = useCallback((station: CatStationId): void => {
    if (station === "bed") return; // Home anchor bed stays on
    const current = readSettings();
    writeSettings({
      ...current,
      enabledStations: {
        ...current.enabledStations,
        [station]: !current.enabledStations[station],
      },
    });
  }, []);

  const resetAll = useCallback((): void => {
    writeSettings(DEFAULT_SETTINGS);
  }, []);

  return {
    settings,
    telemetry,
    setMode,
    setMoodOverride,
    setAnimOverride,
    toggleStation,
    updateSettings,
    resetAll,
  };
}

