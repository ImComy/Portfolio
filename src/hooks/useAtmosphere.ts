"use client";

import { useCallback, useEffect, useState } from "react";
import { type SkySceneId, type WeatherState } from "@/types/sky";
import { useTheme } from "@/hooks/useTheme";
import { getApproximateWeather, type WeatherTelemetry } from "@/lib/weather";
import { useAppDispatch } from "@/store/hooks";
import { markAtmosphereReady } from "@/store/slices/appSlice";

export type SceneOverride = "auto" | SkySceneId;
export type WeatherOverride = "auto" | WeatherState;

const SCENE_KEY = "imcomy-debug-scene";
const WEATHER_KEY = "imcomy-debug-weather";
const SYNC_EVENT = "imcomy-atmosphere-sync";

let memoryScene: SceneOverride = "auto";
let memoryWeather: WeatherOverride = "auto";

function readStoredScene(): SceneOverride {
  if (typeof window === "undefined") return memoryScene;
  try {
    const val = localStorage.getItem(SCENE_KEY) as SceneOverride | null;
    if (val === "day" || val === "night" || val === "auto") {
      memoryScene = val;
      return val;
    }
  } catch {
    // Ignore
  }
  return memoryScene;
}

function readStoredWeather(): WeatherOverride {
  if (typeof window === "undefined") return memoryWeather;
  try {
    const val = localStorage.getItem(WEATHER_KEY) as WeatherOverride | null;
    if (
      val === "auto" ||
      val === "clear" ||
      val === "partly-cloudy" ||
      val === "cloudy" ||
      val === "rain" ||
      val === "snow" ||
      val === "fog" ||
      val === "dusty"
    ) {
      memoryWeather = val;
      return val;
    }
  } catch {
    // Ignore
  }
  return memoryWeather;
}

export function useAtmosphere(): {
  activeScene: SkySceneId;
  activeWeather: WeatherState;
  sceneOverride: SceneOverride;
  weatherOverride: WeatherOverride;
  telemetry: WeatherTelemetry | null;
  mounted: boolean;
  setSceneOverride: (next: SceneOverride) => void;
  setWeatherOverride: (next: WeatherOverride) => void;
  refreshWeather: () => Promise<void>;
} {
  const { theme, mounted: themeMounted } = useTheme();
  const dispatch = useAppDispatch();
  const [sceneOverride, setSceneState] = useState<SceneOverride>("auto");
  const [weatherOverride, setWeatherState] = useState<WeatherOverride>("auto");
  const [telemetry, setTelemetry] = useState<WeatherTelemetry | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setSceneState(readStoredScene());
    setWeatherState(readStoredWeather());
    setHydrated(true);

    let cancelled = false;
    getApproximateWeather()
      .then((data) => {
        if (!cancelled) {
          setTelemetry(data);
          dispatch(markAtmosphereReady());
        }
      })
      .catch(() => {
        if (!cancelled) {
          dispatch(markAtmosphereReady());
        }
      });

    const onSync = (): void => {
      setSceneState(readStoredScene());
      setWeatherState(readStoredWeather());
    };
    window.addEventListener(SYNC_EVENT, onSync);
    return () => {
      cancelled = true;
      window.removeEventListener(SYNC_EVENT, onSync);
    };
  }, [dispatch]);

  const setSceneOverride = useCallback((next: SceneOverride): void => {
    memoryScene = next;
    setSceneState(next);
    try {
      localStorage.setItem(SCENE_KEY, next);
    } catch {
      // Ignore
    }
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  const setWeatherOverride = useCallback((next: WeatherOverride): void => {
    memoryWeather = next;
    setWeatherState(next);
    try {
      localStorage.setItem(WEATHER_KEY, next);
    } catch {
      // Ignore
    }
    window.dispatchEvent(new Event(SYNC_EVENT));
  }, []);

  const refreshWeather = useCallback(async (): Promise<void> => {
    const data = await getApproximateWeather(true);
    setTelemetry(data);
  }, []);

  const activeScene: SkySceneId =
    sceneOverride === "auto" ? (theme === "dark" ? "night" : "day") : sceneOverride;

  const activeWeather: WeatherState =
    weatherOverride === "auto" ? (telemetry?.clampedWeather ?? "clear") : weatherOverride;

  return {
    activeScene,
    activeWeather,
    sceneOverride,
    weatherOverride,
    telemetry,
    mounted: themeMounted && hydrated,
    setSceneOverride,
    setWeatherOverride,
    refreshWeather,
  };
}

