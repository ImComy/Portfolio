export type CatMode = "roam" | "nap" | "off";

export type AudioMood = "day" | "rain" | "night";

export interface AudioTrackSlot {
  mood: AudioMood;
  label: string;
  description: string;
  /** Future audio asset path (e.g., "/audio/day-loop.mp3"). Empty in v1 stub. */
  src: string | null;
}

