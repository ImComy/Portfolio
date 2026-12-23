import { type WeatherState } from "@/types/sky";

export interface WeatherTelemetry {
  city: string;
  country: string;
  rawWmoCode: number | null;
  cloudCover: number | null;
  dustUgM3: number | null;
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

const CACHE_KEY = "imcomy-weather-v2";
const CACHE_TTL_MS = 30 * 60 * 1000;

/**
 * Calm Weather Clamper:
 * Maps all WMO weather codes + cloud cover + dust telemetry into 7 calm,
 * non-distracting ambient states (`clear`, `partly-cloudy`, `cloudy`, `rain`,
 * `snow`, `fog`, `dusty`). Severe storms/blizzards are clamped to gentle versions.
 */
export function sanitizeWeatherCode(
  code: number,
  cloudCover = 0,
  dustUgM3 = 0
): {
  state: WeatherState;
  label: string;
  clampedFromExtreme: boolean;
} {
  // 95-99: Thunderstorm / Hail -> clamped strictly to gentle rain
  if (code >= 95) {
    return {
      state: "rain",
      label: "Thunderstorm (clamped to gentle rain)",
      clampedFromExtreme: true,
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
  // 51-67, 80-82: Drizzle / Rain / Showers
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    const heavy = code === 65 || code === 67 || code === 82;
    return {
      state: "rain",
      label: heavy ? "Heavy rain (clamped to gentle)" : "Rain",
      clampedFromExtreme: heavy,
    };
  }
  // 45, 48: Fog / Rime fog
  if (code === 45 || code === 48) {
    return { state: "fog", label: "Fog", clampedFromExtreme: false };
  }
  // High airborne dust (e.g., Khamsin / desert haze >= 80 ug/m3)
  if (dustUgM3 >= 80) {
    return {
      state: "dusty",
      label: `Dusty haze (${Math.round(dustUgM3)} µg/m³)`,
      clampedFromExtreme: dustUgM3 > 250,
    };
  }
  // 3 or heavy cloud cover: Cloudy / Overcast
  if (code === 3 || cloudCover >= 75) {
    return { state: "cloudy", label: "Overcast / Cloudy", clampedFromExtreme: false };
  }
  // 1, 2 or moderate cloud cover: Partly cloudy
  if (code === 1 || code === 2 || cloudCover >= 25) {
    return { state: "partly-cloudy", label: "Partly cloudy", clampedFromExtreme: false };
  }

  return { state: "clear", label: "Clear sky", clampedFromExtreme: false };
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
    const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current=weather_code,cloud_cover`;
    const dustUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${coords.latitude}&longitude=${coords.longitude}&current=dust`;

    const [forecastRes, dustRes] = await Promise.allSettled([
      fetch(forecastUrl, { signal: AbortSignal.timeout(4000) }),
      fetch(dustUrl, { signal: AbortSignal.timeout(3500) }),
    ]);

    if (forecastRes.status !== "fulfilled" || !forecastRes.value.ok) {
      throw new Error("Weather fetch failed");
    }

    const forecastJson = (await forecastRes.value.json()) as {
      current?: { weather_code?: number; cloud_cover?: number };
    };
    const code =
      typeof forecastJson.current?.weather_code === "number"
        ? forecastJson.current.weather_code
        : 0;
    const cloudCover =
      typeof forecastJson.current?.cloud_cover === "number"
        ? forecastJson.current.cloud_cover
        : 0;

    let dust = 0;
    if (dustRes.status === "fulfilled" && dustRes.value.ok) {
      const dustJson = (await dustRes.value.json()) as { current?: { dust?: number } };
      if (typeof dustJson.current?.dust === "number") {
        dust = dustJson.current.dust;
      }
    }

    const sanitized = sanitizeWeatherCode(code, cloudCover, dust);

    const telemetry: WeatherTelemetry = {
      city: coords.city,
      country: coords.country,
      rawWmoCode: code,
      cloudCover,
      dustUgM3: dust,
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
      cloudCover: null,
      dustUgM3: null,
      rawLabel: "Offline fallback",
      clampedWeather: "clear",
      wasClampedFromExtreme: false,
      source: "fallback",
    };
  }
}
