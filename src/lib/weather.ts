import { type WeatherState } from "@/types/sky";

export interface WeatherTelemetry {
  city: string;
  country: string;
  rawWmoCode: number | null;
  rawLabel: string;
  clampedWeather: WeatherState;
  wasClampedFromExtreme: boolean;
  source: "api" | "fallback";
}

const FALLBACK_COORDS = {
  latitude: 30.5965,
  longitude: 32.2715,
  city: "Ismailia",
  country: "EG",
};

const CACHE_KEY = "imcomy-weather-v1";
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes

/**
 * Calm Weather Clamper:
 * Maps all WMO weather codes (including severe thunderstorms, hail, and blizzards)
 * into at most 4 gentle, ambient states so the hero never flashes, shakes, or
 * distracts from the scenery and reading flow.
 */
export function sanitizeWeatherCode(code: number): {
  state: WeatherState;
  label: string;
  clampedFromExtreme: boolean;
} {
  // 0-2: Clear / Mainly clear / Partly cloudy
  if (code <= 2) {
    return { state: "clear", label: code === 0 ? "Clear sky" : "Partly cloudy", clampedFromExtreme: false };
  }
  // 3, 45, 48: Overcast / Fog
  if (code === 3 || code === 45 || code === 48) {
    return { state: "fog", label: code === 3 ? "Overcast" : "Fog", clampedFromExtreme: false };
  }
  // 51-67, 80-82: Drizzle / Rain / Showers
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    const heavy = code === 65 || code === 67 || code === 82;
    return {
      state: "rain",
      label: heavy ? "Heavy rain (clamped to gentle)" : "Rain",
      clampedFromExtreme: heavy,
    };
  }
  // 71-77, 85-86: Snow / Snow grains / Snow showers
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    const heavy = code === 75 || code === 86;
    return {
      state: "snow",
      label: heavy ? "Heavy snow (clamped to gentle)" : "Snow",
      clampedFromExtreme: heavy,
    };
  }
  // 95-99: Thunderstorm / Hail -> clamped strictly to gentle rain (no lightning/storm)
  if (code >= 95) {
    return {
      state: "rain",
      label: "Thunderstorm (clamped to gentle rain)",
      clampedFromExtreme: true,
    };
  }

  return { state: "clear", label: "Clear", clampedFromExtreme: false };
}

async function fetchApproximateCoords(): Promise<{
  latitude: number;
  longitude: number;
  city: string;
  country: string;
}> {
  try {
    const res = await fetch("https://get.geojs.io/v1/ip/geo.json", {
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return FALLBACK_COORDS;
    const data = (await res.json()) as {
      latitude?: string;
      longitude?: string;
      city?: string;
      country_code?: string;
    };
    const lat = Number(data.latitude);
    const lon = Number(data.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return FALLBACK_COORDS;
    return {
      latitude: lat,
      longitude: lon,
      city: data.city || "Approximate",
      country: data.country_code || "",
    };
  } catch {
    return FALLBACK_COORDS;
  }
}

export async function getApproximateWeather(forceRefresh = false): Promise<WeatherTelemetry> {
  if (!forceRefresh && typeof window !== "undefined") {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { ts: number; data: WeatherTelemetry };
        if (Date.now() - parsed.ts < CACHE_TTL_MS) {
          return parsed.data;
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  const coords = await fetchApproximateCoords();

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current=weather_code`;
    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    if (!res.ok) throw new Error("Weather fetch failed");

    const json = (await res.json()) as { current?: { weather_code?: number } };
    const code = typeof json.current?.weather_code === "number" ? json.current.weather_code : 0;
    const sanitized = sanitizeWeatherCode(code);

    const telemetry: WeatherTelemetry = {
      city: coords.city,
      country: coords.country,
      rawWmoCode: code,
      rawLabel: sanitized.label,
      clampedWeather: sanitized.state,
      wasClampedFromExtreme: sanitized.clampedFromExtreme,
      source: "api",
    };

    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: telemetry }));
    } catch {
      // Ignore storage errors
    }

    return telemetry;
  } catch {
    return {
      city: coords.city,
      country: coords.country,
      rawWmoCode: null,
      rawLabel: "Offline fallback",
      clampedWeather: "clear",
      wasClampedFromExtreme: false,
      source: "fallback",
    };
  }
}

