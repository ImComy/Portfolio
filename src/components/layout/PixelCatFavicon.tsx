"use client";

import { useEffect, useState } from "react";
import { useAtmosphere } from "@/hooks/useAtmosphere";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { type CatTelemetry } from "@/types/cat";

type SectionTone = "hero" | "mid" | "contact";

function buildCatFaviconDataUri(opts: {
  asleep: boolean;
  blinking: boolean;
  scene: "day" | "twilight" | "night";
  tone: SectionTone;
  chatOpen: boolean;
  ballActive: boolean;
}): string {
  const { asleep, blinking, scene, tone, chatOpen, ballActive } = opts;

  const bg =
    scene === "day"
      ? "#dbeafe"
      : scene === "twilight"
        ? "#1e1b4b"
        : "#0b0f1b";

  const accent =
    tone === "hero"
      ? "#60a5fa"
      : tone === "mid"
        ? "#38bdf8"
        : "#f59e0b";

  const eyes =
    asleep || blinking
      ? `<rect x="5" y="9" width="2" height="1" fill="#1e293b"/>
         <rect x="9" y="9" width="2" height="1" fill="#1e293b"/>`
      : `<rect x="5" y="8" width="2" height="2" fill="#0f172a"/>
         <rect x="9" y="8" width="2" height="2" fill="#0f172a"/>
         <rect x="5" y="8" width="1" height="1" fill="#ffffff"/>
         <rect x="9" y="8" width="1" height="1" fill="#ffffff"/>`;

  const sleepZ = asleep
    ? `<rect x="12" y="2" width="3" height="1" fill="#93c5fd"/>
       <rect x="13" y="3" width="1" height="1" fill="#93c5fd"/>
       <rect x="12" y="4" width="3" height="1" fill="#93c5fd"/>`
    : "";

  const chatSparkle =
    !asleep && chatOpen
      ? `<rect x="12" y="2" width="3" height="2" fill="#38bdf8"/>
         <rect x="13" y="4" width="1" height="1" fill="#38bdf8"/>
         <rect x="13" y="2" width="1" height="1" fill="#fef08a"/>`
      : "";

  const ballDot =
    !asleep && ballActive
      ? `<rect x="1" y="12" width="3" height="3" fill="#f97316"/>
         <rect x="2" y="12" width="1" height="1" fill="#fed7aa"/>`
      : "";

  const skyStar =
    scene !== "day" && !asleep && !chatOpen
      ? `<rect x="2" y="2" width="1" height="1" fill="#fde68a"/>`
      : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">
    <rect width="16" height="16" rx="3" fill="${bg}"/>
    <rect x="13" y="13" width="2" height="2" fill="${accent}"/>
    ${skyStar}
    <!-- Ears -->
    <rect x="3" y="3" width="2" height="3" fill="#0f172a"/>
    <rect x="11" y="3" width="2" height="3" fill="#0f172a"/>
    <rect x="4" y="4" width="1" height="2" fill="#f1f5f9"/>
    <rect x="11" y="4" width="1" height="2" fill="#f1f5f9"/>
    <rect x="4" y="5" width="1" height="1" fill="#f472b6"/>
    <rect x="11" y="5" width="1" height="1" fill="#f472b6"/>
    <!-- Head outline & white pixel fur -->
    <rect x="4" y="5" width="8" height="1" fill="#0f172a"/>
    <rect x="3" y="6" width="10" height="6" fill="#0f172a"/>
    <rect x="4" y="12" width="8" height="1" fill="#0f172a"/>
    <rect x="4" y="6" width="8" height="6" fill="#f8fafc"/>
    <rect x="3" y="7" width="10" height="4" fill="#f8fafc"/>
    <!-- Whiskers -->
    <rect x="2" y="9" width="1" height="1" fill="#94a3b8"/>
    <rect x="13" y="9" width="1" height="1" fill="#94a3b8"/>
    <!-- Eyes & pink nose -->
    ${eyes}
    <rect x="7" y="10" width="2" height="1" fill="#f472b6"/>
    ${sleepZ}
    ${chatSparkle}
    ${ballDot}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Dynamic 16x16 Pixel-Art Cat Favicon:
 * - Awake & occasionally blinking when the tab is focused.
 * - Curls up to sleep with a pixel "z" on `visibilitychange` when hidden.
 * - Mirrors Ismailia day/twilight/night sky, active section accent, and live cat actions (AI chat / ball).
 */
export function PixelCatFavicon(): null {
  const { activeScene } = useAtmosphere();
  const reducedMotion = useReducedMotion();

  const [hidden, setHidden] = useState(false);
  const [blinking, setBlinking] = useState(false);
  const [tone, setTone] = useState<SectionTone>("hero");
  const [telemetry, setTelemetry] = useState<CatTelemetry | null>(null);

  useEffect(() => {
    const syncVisibility = (): void => setHidden(document.hidden);
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => document.removeEventListener("visibilitychange", syncVisibility);
  }, []);

  useEffect(() => {
    if (hidden || reducedMotion) {
      setBlinking(false);
      return;
    }

    let timeoutId: number | undefined;
    const intervalId = window.setInterval(() => {
      setBlinking(true);
      timeoutId = window.setTimeout(() => setBlinking(false), 150);
    }, 4600);

    return () => {
      window.clearInterval(intervalId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [hidden, reducedMotion]);

  useEffect(() => {
    const onTelemetry = (event: Event): void => {
      const detail = (event as CustomEvent<CatTelemetry>).detail;
      if (detail) setTelemetry(detail);
    };
    window.addEventListener("imcomy-cat-telemetry", onTelemetry);
    return () => window.removeEventListener("imcomy-cat-telemetry", onTelemetry);
  }, []);

  useEffect(() => {
    const onScroll = (): void => {
      const y = window.scrollY;
      const docHeight = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const ratio = y / docHeight;
      if (ratio < 0.28) setTone("hero");
      else if (ratio < 0.75) setTone("mid");
      else setTone("contact");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const isSleepingAnim =
      telemetry?.anim === "sleep" ||
      telemetry?.anim === "sleepLoaf" ||
      telemetry?.anim === "sleepStretch";
    const asleep = hidden || isSleepingAnim;
    const chatOpen = telemetry?.state === "ASK_AI";
    const ballActive = telemetry?.state === "CHASE_BALL";

    const href = buildCatFaviconDataUri({
      asleep,
      blinking,
      scene: activeScene,
      tone,
      chatOpen,
      ballActive,
    });

    let link = document.querySelector<HTMLLinkElement>('link[data-cat-favicon="true"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/svg+xml";
      link.setAttribute("data-cat-favicon", "true");
      document.head.appendChild(link);
    }
    link.href = href;
  }, [activeScene, blinking, hidden, telemetry, tone]);

  return null;
}
