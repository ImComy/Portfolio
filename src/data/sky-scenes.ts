import { type SkySceneConfig, type SkySceneId } from "@/types/sky";

/**
 * Declarative pixel-art sky layer registry (Light -> day, Dark -> night).
 * Upper-left sky pocket is kept clear across both scenes so hero header copy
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
      { id: "day-sun", src: "/sky/day/sun.png", alt: "", priority: true },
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
      { id: "night-clouds-back", src: "/sky/night/3.png", alt: "", driftSeconds: 155, direction: "left" },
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
};
