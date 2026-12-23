export type SkySceneId = "day" | "night";

export type WeatherState =
  | "clear"
  | "partly-cloudy"
  | "cloudy"
  | "rain"
  | "snow"
  | "fog"
  | "dusty";

export interface SkyLayerConfig {
  id: string;
  src: string;
  alt: string;
  /** Drift duration in seconds. Omit or set 0 for static layers (sky base, moon, stars). */
  driftSeconds?: number;
  direction?: "left" | "right";
  opacity?: number;
  /** Prioritize loading for base sky layer */
  priority?: boolean;
}

export interface SkySceneConfig {
  id: SkySceneId;
  label: string;
  fallbackBg: string;
  /** Protective scrim tuned to keep hero typography WCAG AA readable without heavy glass cards */
  scrimGradient: string;
  /** Whether text over the sky should use light ink or dark ink */
  inkTone: "light" | "dark";
  layers: SkyLayerConfig[];
}

