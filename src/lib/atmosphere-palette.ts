import { type SkySceneId, type WeatherState } from "@/types/sky";

export interface AtmospherePalette {
  /** First harmonious mesh glow color (upper-right) */
  colorA: string;
  /** Second harmonious mesh glow color (lower-left) */
  colorB: string;
  /** Mesh layer opacity multipliers */
  meshOpacityA: number;
  meshOpacityB: number;
  /** Interactive cursor light inner core stop */
  cursorCore: string;
  /** Interactive cursor light mid-gradient feather stop */
  cursorOuter: string;
  /** Floating particle fill class */
  particleClass: string;
  /** Glow shadow for brighter drifting particles */
  particleGlow: string;
  /** Overall particle layer opacity */
  particleLayerOpacity: number;
  /** Desk window shaft top tint (About section) */
  beamPrimary: string;
  /** Desk window shaft fade stop */
  beamFade: string;
  /** Desk window corner halo */
  beamHalo: string;
  /** RGB triplet for subtle pixel motes inside About stage */
  deskMoteRgb: string;
  /** Beam opacity multiplier */
  beamOpacity: number;
}

/**
 * Full 2 × 7 weather-matched gradient matrix.
 *
 * - Light Mode (Day): Warm-tinted cursor light on sunny/partly-cloudy/dusty days,
 *   cooling smoothly on cloudy/rain/snow/fog so the mood always matches the weather.
 * - Dark Mode (Night): Pure blue-based cursor light across every weather state,
 *   shifting naturally from moonlight cobalt to rain indigo, storm slate, or ice blue.
 */
export function getAtmospherePalette(
  scene: SkySceneId,
  weather: WeatherState
): AtmospherePalette {
  if (scene === "day") {
    switch (weather) {
      case "partly-cloudy":
        return {
          colorA: "rgba(92, 166, 236, 0.28)",
          colorB: "rgba(250, 200, 146, 0.22)",
          meshOpacityA: 1,
          meshOpacityB: 1,
          cursorCore: "rgba(250, 196, 132, 0.24)",
          cursorOuter: "rgba(176, 208, 240, 0.10)",
          particleClass: "bg-warm/70",
          particleGlow: "0 0 11px 2px rgba(250, 196, 132, 0.38)",
          particleLayerOpacity: 0.9,
          beamPrimary: "rgba(92, 166, 236, 0.22)",
          beamFade: "rgba(250, 200, 146, 0.12)",
          beamHalo: "rgba(92, 166, 236, 0.18)",
          deskMoteRgb: "238, 212, 168",
          beamOpacity: 0.9,
        };

      case "cloudy":
        return {
          colorA: "rgba(116, 148, 186, 0.30)",
          colorB: "rgba(168, 180, 196, 0.24)",
          meshOpacityA: 1,
          meshOpacityB: 1,
          cursorCore: "rgba(154, 174, 198, 0.24)",
          cursorOuter: "rgba(196, 204, 216, 0.10)",
          particleClass: "bg-accent/55",
          particleGlow: "0 0 9px 1.5px rgba(116, 148, 186, 0.32)",
          particleLayerOpacity: 0.62,
          beamPrimary: "rgba(116, 148, 186, 0.20)",
          beamFade: "rgba(168, 180, 196, 0.08)",
          beamHalo: "rgba(116, 148, 186, 0.16)",
          deskMoteRgb: "162, 182, 206",
          beamOpacity: 0.72,
        };

      case "rain":
        return {
          colorA: "rgba(74, 126, 188, 0.34)",
          colorB: "rgba(122, 148, 176, 0.26)",
          meshOpacityA: 1,
          meshOpacityB: 1,
          cursorCore: "rgba(94, 142, 196, 0.24)",
          cursorOuter: "rgba(148, 172, 198, 0.10)",
          particleClass: "bg-accent/65",
          particleGlow: "0 0 10px 2px rgba(74, 126, 188, 0.40)",
          particleLayerOpacity: 0.72,
          beamPrimary: "rgba(74, 126, 188, 0.22)",
          beamFade: "rgba(122, 148, 176, 0.08)",
          beamHalo: "rgba(74, 126, 188, 0.18)",
          deskMoteRgb: "136, 168, 204",
          beamOpacity: 0.76,
        };

      case "snow":
        return {
          colorA: "rgba(118, 178, 238, 0.30)",
          colorB: "rgba(205, 224, 245, 0.32)",
          meshOpacityA: 1,
          meshOpacityB: 1,
          cursorCore: "rgba(150, 196, 240, 0.24)",
          cursorOuter: "rgba(220, 235, 250, 0.12)",
          particleClass: "bg-accent/55",
          particleGlow: "0 0 12px 2px rgba(118, 178, 238, 0.38)",
          particleLayerOpacity: 0.9,
          beamPrimary: "rgba(118, 178, 238, 0.22)",
          beamFade: "rgba(205, 224, 245, 0.14)",
          beamHalo: "rgba(118, 178, 238, 0.18)",
          deskMoteRgb: "198, 220, 245",
          beamOpacity: 0.85,
        };

      case "fog":
        return {
          colorA: "rgba(146, 164, 184, 0.28)",
          colorB: "rgba(212, 206, 196, 0.28)",
          meshOpacityA: 1,
          meshOpacityB: 1,
          cursorCore: "rgba(172, 184, 198, 0.22)",
          cursorOuter: "rgba(216, 214, 208, 0.10)",
          particleClass: "bg-muted-foreground/55",
          particleGlow: "0 0 9px 1.5px rgba(146, 164, 184, 0.28)",
          particleLayerOpacity: 0.58,
          beamPrimary: "rgba(146, 164, 184, 0.18)",
          beamFade: "rgba(212, 206, 196, 0.10)",
          beamHalo: "rgba(146, 164, 184, 0.15)",
          deskMoteRgb: "190, 198, 208",
          beamOpacity: 0.68,
        };

      case "dusty":
        return {
          colorA: "rgba(232, 168, 96, 0.32)",
          colorB: "rgba(214, 178, 134, 0.24)",
          meshOpacityA: 1,
          meshOpacityB: 1,
          cursorCore: "rgba(236, 172, 98, 0.28)",
          cursorOuter: "rgba(226, 194, 152, 0.12)",
          particleClass: "bg-warm/70",
          particleGlow: "0 0 10px 2px rgba(232, 168, 96, 0.40)",
          particleLayerOpacity: 0.85,
          beamPrimary: "rgba(232, 168, 96, 0.26)",
          beamFade: "rgba(214, 178, 134, 0.12)",
          beamHalo: "rgba(232, 168, 96, 0.22)",
          deskMoteRgb: "228, 186, 128",
          beamOpacity: 0.88,
        };

      case "clear":
      default:
        return {
          colorA: "rgba(66, 158, 245, 0.34)",
          colorB: "rgba(255, 190, 118, 0.28)",
          meshOpacityA: 1,
          meshOpacityB: 1,
          cursorCore: "rgba(255, 184, 102, 0.30)",
          cursorOuter: "rgba(255, 212, 152, 0.14)",
          particleClass: "bg-warm/75",
          particleGlow: "0 0 12px 2px rgba(255, 186, 118, 0.48)",
          particleLayerOpacity: 1,
          beamPrimary: "rgba(66, 158, 245, 0.24)",
          beamFade: "rgba(255, 190, 118, 0.16)",
          beamHalo: "rgba(66, 158, 245, 0.20)",
          deskMoteRgb: "245, 210, 148",
          beamOpacity: 1,
        };
    }
  }

  // Night mode — blue-based cursor light across every weather state
  switch (weather) {
    case "partly-cloudy":
      return {
        colorA: "rgba(82, 142, 228, 0.18)",
        colorB: "rgba(74, 104, 166, 0.13)",
        meshOpacityA: 1,
        meshOpacityB: 1,
        cursorCore: "rgba(88, 152, 238, 0.23)",
        cursorOuter: "rgba(66, 114, 196, 0.09)",
        particleClass: "bg-foreground/85",
        particleGlow: "0 0 10px 1.5px rgba(88, 152, 238, 0.48)",
        particleLayerOpacity: 0.88,
        beamPrimary: "rgba(82, 142, 228, 0.19)",
        beamFade: "rgba(74, 104, 166, 0.06)",
        beamHalo: "rgba(82, 142, 228, 0.15)",
        deskMoteRgb: "178, 208, 248",
        beamOpacity: 0.9,
      };

    case "cloudy":
      return {
        colorA: "rgba(78, 108, 156, 0.17)",
        colorB: "rgba(64, 82, 118, 0.12)",
        meshOpacityA: 1,
        meshOpacityB: 1,
        cursorCore: "rgba(86, 122, 174, 0.20)",
        cursorOuter: "rgba(60, 82, 118, 0.08)",
        particleClass: "bg-foreground/55",
        particleGlow: "0 0 8px 1px rgba(86, 122, 174, 0.28)",
        particleLayerOpacity: 0.46,
        beamPrimary: "rgba(78, 108, 156, 0.14)",
        beamFade: "rgba(64, 82, 118, 0.04)",
        beamHalo: "rgba(78, 108, 156, 0.11)",
        deskMoteRgb: "148, 172, 210",
        beamOpacity: 0.52,
      };

    case "rain":
      return {
        colorA: "rgba(64, 112, 190, 0.20)",
        colorB: "rgba(56, 104, 146, 0.14)",
        meshOpacityA: 1,
        meshOpacityB: 1,
        cursorCore: "rgba(74, 134, 212, 0.24)",
        cursorOuter: "rgba(54, 100, 152, 0.09)",
        particleClass: "bg-foreground/65",
        particleGlow: "0 0 9px 1.2px rgba(74, 134, 212, 0.36)",
        particleLayerOpacity: 0.54,
        beamPrimary: "rgba(64, 112, 190, 0.16)",
        beamFade: "rgba(56, 104, 146, 0.05)",
        beamHalo: "rgba(64, 112, 190, 0.12)",
        deskMoteRgb: "142, 182, 232",
        beamOpacity: 0.6,
      };

    case "snow":
      return {
        colorA: "rgba(128, 184, 248, 0.20)",
        colorB: "rgba(196, 220, 252, 0.10)",
        meshOpacityA: 1,
        meshOpacityB: 1,
        cursorCore: "rgba(148, 198, 252, 0.24)",
        cursorOuter: "rgba(100, 158, 228, 0.09)",
        particleClass: "bg-foreground/85",
        particleGlow: "0 0 11px 2px rgba(148, 198, 252, 0.50)",
        particleLayerOpacity: 0.9,
        beamPrimary: "rgba(128, 184, 248, 0.20)",
        beamFade: "rgba(196, 220, 252, 0.06)",
        beamHalo: "rgba(128, 184, 248, 0.16)",
        deskMoteRgb: "212, 232, 255",
        beamOpacity: 0.86,
      };

    case "fog":
      return {
        colorA: "rgba(102, 126, 160, 0.16)",
        colorB: "rgba(130, 148, 174, 0.10)",
        meshOpacityA: 1,
        meshOpacityB: 1,
        cursorCore: "rgba(116, 148, 188, 0.19)",
        cursorOuter: "rgba(88, 112, 144, 0.07)",
        particleClass: "bg-foreground/50",
        particleGlow: "0 0 8px 1px rgba(116, 148, 188, 0.26)",
        particleLayerOpacity: 0.44,
        beamPrimary: "rgba(102, 126, 160, 0.12)",
        beamFade: "rgba(130, 148, 174, 0.04)",
        beamHalo: "rgba(102, 126, 160, 0.10)",
        deskMoteRgb: "168, 188, 212",
        beamOpacity: 0.5,
      };

    case "dusty":
      return {
        colorA: "rgba(76, 122, 196, 0.17)",
        colorB: "rgba(196, 144, 92, 0.11)",
        meshOpacityA: 1,
        meshOpacityB: 1,
        cursorCore: "rgba(92, 150, 228, 0.24)",
        cursorOuter: "rgba(70, 112, 176, 0.08)",
        particleClass: "bg-warm/55",
        particleGlow: "0 0 9px 1.5px rgba(196, 144, 92, 0.30)",
        particleLayerOpacity: 0.65,
        beamPrimary: "rgba(76, 122, 196, 0.15)",
        beamFade: "rgba(196, 144, 92, 0.05)",
        beamHalo: "rgba(76, 122, 196, 0.12)",
        deskMoteRgb: "212, 196, 172",
        beamOpacity: 0.72,
      };

    case "clear":
    default:
      return {
        colorA: "rgba(88, 158, 252, 0.22)",
        colorB: "rgba(68, 108, 214, 0.14)",
        meshOpacityA: 1,
        meshOpacityB: 1,
        cursorCore: "rgba(96, 165, 250, 0.26)",
        cursorOuter: "rgba(59, 130, 246, 0.10)",
        particleClass: "bg-foreground/90",
        particleGlow: "0 0 10px 1.5px rgba(96, 165, 250, 0.55)",
        particleLayerOpacity: 1,
        beamPrimary: "rgba(88, 158, 252, 0.22)",
        beamFade: "rgba(68, 108, 214, 0.07)",
        beamHalo: "rgba(88, 158, 252, 0.18)",
        deskMoteRgb: "186, 214, 255",
        beamOpacity: 1,
      };
  }
}
