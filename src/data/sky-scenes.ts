import { type SkySceneConfig, type SkySceneId } from "@/types/sky";

/**
 * Declarative pixel-art sky layer registry.
 * Upper-left sky pocket is kept clear across all scenes so hero header copy
 * always sits on unobstructed sky, while lower cloud layers drift gently.
 */
export const skyScenes: Record<SkySceneId, SkySceneConfig> = {
  day: {
    id: "day",
    label: "Day",
    fallbackBg: "#6aadff",
    scrimGradient:
      "linear-gradient(180deg, rgba(15, 23, 42, 0.22) 0%, rgba(15, 23, 42, 0.04) 40%, rgba(15, 23, 42, 0) 100%)",
    inkTone: "light",
    layers: [
      { id: "day-sky", src: "/sky/day/1.png", alt: "", priority: true },
      { id: "day-far", src: "/sky/day/2.png", alt: "", driftSeconds: 170, direction: "left" },
      { id: "day-cumulus", src: "/sky/day/3.png", alt: "", priority: true },
      { id: "day-near", src: "/sky/day/4.png", alt: "", driftSeconds: 75, direction: "left" },
    ],
  },
  night: {
    id: "night",
    label: "Night",
    fallbackBg: "#00003e",
    scrimGradient:
      "linear-gradient(180deg, rgba(2, 6, 23, 0.28) 0%, rgba(2, 6, 23, 0) 42%, rgba(2, 6, 23, 0) 100%)",
    inkTone: "light",
    layers: [
      { id: "night-sky", src: "/sky/night/1.png", alt: "", priority: true },
      { id: "night-moon-stars", src: "/sky/night/2.png", alt: "", priority: true },
      { id: "night-clouds-back", src: "/sky/night/3.png", alt: "", priority: true },
      { id: "night-clouds-frame", src: "/sky/night/4.png", alt: "" },
      {
        id: "night-mist-1",
        src: "/sky/night/5.png",
        alt: "",
        driftSeconds: 130,
        direction: "left",
        opacity: 0.1,
      },
      {
        id: "night-mist-2",
        src: "/sky/night/6.png",
        alt: "",
        driftSeconds: 85,
        direction: "right",
        opacity: 0.08,
      },
    ],
  },
  dawn: {
    id: "dawn",
    label: "Dawn",
    fallbackBg: "#ff7cab",
    scrimGradient:
      "linear-gradient(180deg, rgba(24, 16, 32, 0.22) 0%, rgba(24, 16, 32, 0) 42%, rgba(24, 16, 32, 0) 100%)",
    inkTone: "light",
    layers: [
      { id: "dawn-sky", src: "/sky/dawn/1.png", alt: "", priority: true },
      { id: "dawn-plane", src: "/sky/dawn/2.png", alt: "" },
      { id: "dawn-far", src: "/sky/dawn/3.png", alt: "", driftSeconds: 165, direction: "left" },
      { id: "dawn-mid", src: "/sky/dawn/4.png", alt: "", driftSeconds: 110, direction: "left" },
      { id: "dawn-near", src: "/sky/dawn/5.png", alt: "", driftSeconds: 68, direction: "left" },
    ],
  },
  dusk: {
    id: "dusk",
    label: "Dusk",
    fallbackBg: "#422362",
    scrimGradient:
      "linear-gradient(180deg, rgba(16, 8, 28, 0.24) 0%, rgba(16, 8, 28, 0) 42%, rgba(16, 8, 28, 0) 100%)",
    inkTone: "light",
    layers: [
      { id: "dusk-sky", src: "/sky/dusk/1.png", alt: "", priority: true },
      { id: "dusk-moon", src: "/sky/dusk/2.png", alt: "" },
      { id: "dusk-far", src: "/sky/dusk/3.png", alt: "" },
      { id: "dusk-mid", src: "/sky/dusk/4.png", alt: "", driftSeconds: 115, direction: "left" },
      { id: "dusk-near", src: "/sky/dusk/5.png", alt: "", driftSeconds: 72, direction: "left" },
    ],
  },
};
