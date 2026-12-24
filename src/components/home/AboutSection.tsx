"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, type PanInfo } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Shuffle,
  Trophy,
} from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useAtmosphere } from "@/hooks/useAtmosphere";
import { profile } from "@/data/profile";
import { cn } from "@/lib/cn";

type CardId = "portrait" | "hackathon" | "experience" | "study";

const INITIAL_ORDER: CardId[] = ["portrait", "hackathon", "experience", "study"];

/** Resting fan offsets for printed cards on the lit desk */
const STACK_POSE = [
  { rotate: -2.2, x: 0, y: 0, scale: 1 },
  { rotate: 4.5, x: 14, y: 8, scale: 0.96 },
  { rotate: -5.5, x: -12, y: 14, scale: 0.92 },
  { rotate: 7.5, x: 8, y: 20, scale: 0.88 },
];

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}

/**
 * Ambient micro-motes drifting softly inside the diagonal sun/moon window shaft
 * behind/around the Polaroid stack.
 */
function DeskLightMotes({
  isDay,
  reduced,
}: {
  isDay: boolean;
  reduced: boolean;
}): React.ReactElement | null {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 220;
    const H = 220;
    const motes: Mote[] = Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 73) % 100) * (W / 100),
      y: ((i * 41) % 100) * (H / 100),
      vx: 0.08 + (i % 3) * 0.04,
      vy: -0.05 - (i % 4) * 0.02,
      size: i % 5 === 0 ? 2 : 1,
      alpha: isDay ? 0.35 + (i % 3) * 0.14 : 0.25 + (i % 3) * 0.12,
      phase: i * 1.1,
    }));

    let rafId = 0;
    let last = 0;
    const stepMs = 1000 / 24;

    const tick = (now: number): void => {
      if (now - last >= stepMs) {
        last = now;
        ctx.clearRect(0, 0, W, H);
        const rgb = isDay ? "255, 236, 190" : "186, 214, 255";
        for (const m of motes) {
          m.x += m.vx + Math.sin(now * 0.0007 + m.phase) * 0.06;
          m.y += m.vy;
          if (m.x > W + 2) m.x = -2;
          if (m.y < -2) m.y = H + 2;

          // Fade softly near edges so motes live inside the light shaft
          const diag = (m.x / W + m.y / H) * 0.5;
          const beamMask = Math.max(0, 1 - Math.abs(diag - 0.42) * 2.2);
          if (beamMask <= 0.02) continue;

          ctx.fillStyle = `rgba(${rgb}, ${(m.alpha * beamMask).toFixed(3)})`;
          ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isDay, reduced]);

  if (reduced) return null;

  return (
    <canvas
      ref={canvasRef}
      width={220}
      height={220}
      aria-hidden="true"
      className="pixel-art pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}

/**
 * High-craft About Me section:
 * - Left: Open borderless editorial narrative + readable icon facts + direct links & socials.
 * - Right: Lit Desk Stage receiving directional sunlight (`day`) or moonlight (`night`)
 *   window rays, drifting dust motes, dynamic directional shadows, and a draggable/flickable
 *   Polaroid milestone stack with a crisp pixel-tape accent.
 */
export function AboutSection(): React.ReactElement {
  const { t } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const { activeScene } = useAtmosphere();
  const isDay = activeScene === "day";

  const [order, setOrder] = useState<CardId[]>(INITIAL_ORDER);
  const stageRef = useRef<HTMLDivElement>(null);

  const cycleTop = useCallback((): void => {
    setOrder((prev) => {
      const [first, ...rest] = prev;
      return [...rest, first];
    });
  }, []);

  const bringToTop = useCallback((id: CardId): void => {
    setOrder((prev) => {
      const idx = prev.indexOf(id);
      if (idx <= 0) return prev;
      return [...prev.slice(idx), ...prev.slice(0, idx)];
    });
  }, []);

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo): void => {
      const distance = Math.hypot(info.offset.x, info.offset.y);
      const speed = Math.hypot(info.velocity.x, info.velocity.y);
      if (distance > 85 || speed > 420) {
        cycleTop();
      }
    },
    [cycleTop]
  );

  const handleStagePointer = (e: React.PointerEvent<HTMLDivElement>): void => {
    if (prefersReducedMotion || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    stageRef.current.style.setProperty("--lx", nx.toFixed(3));
    stageRef.current.style.setProperty("--ly", ny.toFixed(3));
  };

  const handleStageLeave = (): void => {
    if (!stageRef.current) return;
    stageRef.current.style.setProperty("--lx", "0");
    stageRef.current.style.setProperty("--ly", "0");
  };

  const activeCardId = order[0];
  const topIndex = INITIAL_ORDER.indexOf(activeCardId) + 1;

  return (
    <section
      id="about-heading"
      aria-labelledby="about-title"
      className="grid grid-cols-1 items-center gap-12 md:grid-cols-12 md:gap-10 lg:gap-14"
    >
      {/* Left: Open, calm editorial copy + quick facts + actions + socials */}
      <div className="order-2 space-y-6 md:order-1 md:col-span-6 lg:col-span-6">
        <div className="space-y-2.5">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
            {t("about.eyebrow")}
          </p>
          <h2
            id="about-title"
            className="font-serif text-[clamp(1.75rem,3.2vw,2.45rem)] font-medium leading-[1.15] tracking-tight text-foreground"
          >
            {t("about.heading")}
          </h2>
        </div>

        <div className="max-w-prose space-y-3.5 text-[15px] leading-[1.75] text-foreground/85 sm:text-base">
          <p>{t("about.p1")}</p>
          <p className="text-muted-foreground">{t("about.p2")}</p>
        </div>

        <ul className="space-y-2 pt-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
            <span>{t("about.metaLocationVal")}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <GraduationCap className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
            <span>{t("about.metaEducationVal")}</span>
          </li>
          <li className="flex items-center gap-2.5">
            <Globe className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
            <span>{t("about.metaLanguagesVal")}</span>
          </li>
        </ul>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-border pt-5">
          <Link
            href="/diary"
            className="group inline-flex h-9 items-center gap-1.5 rounded-ui bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90"
          >
            <span>{t("about.readStory")}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </Link>

          <a
            href={profile.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1 rounded-ui border border-border bg-surface-elevated px-3.5 text-sm font-medium text-foreground transition-colors hover:border-foreground/25 hover:bg-surface"
          >
            <span>{t("about.downloadCv")}</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 opacity-75 rtl:-scale-x-100"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </a>

          <div className="flex items-center gap-1">
            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("about.github")}
              title={t("about.github")}
              className="inline-flex h-8 w-8 items-center justify-center rounded-ui text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              <Github className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("about.linkedin")}
              title={t("about.linkedin")}
              className="inline-flex h-8 w-8 items-center justify-center rounded-ui text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              <Linkedin className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
            <a
              href={`mailto:${profile.email}`}
              aria-label={t("about.email")}
              title={profile.email}
              className="inline-flex h-8 w-8 items-center justify-center rounded-ui text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              <Mail className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      {/* Right: Lit Desk Stage (window sunlight/moonlight rays + floating motes + Polaroid stack) */}
      <div className="order-1 md:order-2 md:col-span-6 lg:col-span-6">
        <div
          ref={stageRef}
          data-cat-ignore
          onPointerMove={handleStagePointer}
          onPointerLeave={handleStageLeave}
          className="relative flex flex-col items-center justify-center overflow-hidden rounded-xl border border-border bg-surface/75 px-6 pb-8 pt-12 sm:px-10 sm:pb-10 sm:pt-14"
          style={
            {
              "--lx": "0",
              "--ly": "0",
            } as React.CSSProperties
          }
        >
          {/* Subtle architectural dot/paper desk texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                "radial-gradient(hsl(var(--border)) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />

          {/* Volumetric diagonal sunlight / moonlight window beams */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-700"
            style={{
              transform: prefersReducedMotion
                ? undefined
                : "translate3d(calc(var(--lx) * -10px), calc(var(--ly) * -6px), 0)",
              willChange: prefersReducedMotion ? undefined : "transform",
            }}
          >
            <div
              className={cn(
                "absolute -top-24 left-1/4 h-[160%] w-28 -rotate-[26deg] blur-lg",
                !prefersReducedMotion && "animate-ray-breathe"
              )}
              style={{
                background: isDay
                  ? "linear-gradient(180deg, hsl(var(--warm) / 0.24) 0%, hsl(var(--warm) / 0.08) 55%, transparent 90%)"
                  : "linear-gradient(180deg, hsl(var(--accent) / 0.22) 0%, hsl(var(--accent) / 0.06) 55%, transparent 90%)",
              }}
            />
            <div
              className={cn(
                "absolute -top-24 left-[52%] h-[160%] w-16 -rotate-[26deg] blur-md",
                !prefersReducedMotion && "animate-ray-breathe"
              )}
              style={{
                animationDelay: "2s",
                background: isDay
                  ? "linear-gradient(180deg, hsl(var(--warm) / 0.18) 0%, transparent 82%)"
                  : "linear-gradient(180deg, hsl(var(--accent) / 0.16) 0%, transparent 82%)",
              }}
            />
            <div
              className="absolute -left-16 -top-16 h-64 w-64 rounded-full blur-2xl"
              style={{
                background: isDay
                  ? "radial-gradient(circle, hsl(var(--warm) / 0.20) 0%, transparent 70%)"
                  : "radial-gradient(circle, hsl(var(--accent) / 0.18) 0%, transparent 70%)",
              }}
            />
          </div>

          {/* Floating dust motes inside the sun/moon shaft */}
          <DeskLightMotes isDay={isDay} reduced={prefersReducedMotion} />

          {/* Draggable / Flickable Polaroid Stack */}
          <div className="relative z-10 h-[332px] w-[268px] sm:h-[364px] sm:w-[292px]">
            {order.map((id, stackPos) => {
              const isTop = stackPos === 0;
              const pose = STACK_POSE[stackPos] ?? STACK_POSE[3];

              return (
                <motion.div
                  key={id}
                  layout={!prefersReducedMotion}
                  drag={isTop && !prefersReducedMotion}
                  dragSnapToOrigin
                  dragElastic={0.62}
                  onDragEnd={isTop ? handleDragEnd : undefined}
                  onClick={isTop ? cycleTop : undefined}
                  whileDrag={{ scale: 1.05, rotate: 0, cursor: "grabbing" }}
                  whileHover={
                    isTop && !prefersReducedMotion
                      ? { scale: 1.025, rotate: 0, y: -5 }
                      : undefined
                  }
                  animate={{
                    rotate: prefersReducedMotion ? pose.rotate * 0.4 : pose.rotate,
                    x: pose.x,
                    y: pose.y,
                    scale: pose.scale,
                    zIndex: order.length - stackPos,
                  }}
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 280, damping: 24 }
                  }
                  className={cn(
                    "group/card absolute inset-0 flex select-none flex-col justify-between overflow-hidden rounded-[3px] border border-border bg-surface-elevated p-3 pb-4",
                    isTop ? "cursor-grab" : "cursor-default"
                  )}
                  style={{
                    touchAction: isTop ? "none" : "auto",
                    boxShadow: isTop
                      ? "calc(var(--lx) * -10px + 8px) calc(var(--ly) * -8px + 18px) 34px -8px hsl(var(--scrim) / 0.28)"
                      : "0 10px 24px -10px hsl(var(--scrim) / 0.20)",
                  }}
                >
                  {/* Tiny pixel-art tape strip at top center (one-way pixel bleed) */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "pixel-art pointer-events-none absolute left-1/2 top-0 z-20 h-2.5 w-14 -translate-x-1/2 opacity-75",
                      isDay ? "bg-warm/60" : "bg-accent/45"
                    )}
                  />

                  {/* Specular light sheen gliding across the glossy print */}
                  {isTop && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover/card:opacity-100"
                      style={{
                        background:
                          "linear-gradient(125deg, transparent 18%, hsl(var(--scrim-foreground) / 0.16) 46%, hsl(var(--warm) / 0.08) 56%, transparent 76%)",
                      }}
                    />
                  )}

                  {id === "portrait" && (
                    <>
                      <div className="relative aspect-square w-full overflow-hidden rounded-[2px] bg-surface">
                        <img
                          src="/pfp.png"
                          alt={profile.shortName}
                          width={512}
                          height={512}
                          draggable={false}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="flex items-center justify-between pt-2.5 font-mono text-[11px] text-muted-foreground">
                        <span>{t("about.deck.cards.portrait.caption")}</span>
                        <span className="text-accent">{t("about.deck.cards.portrait.tag")}</span>
                      </div>
                    </>
                  )}

                  {id === "hackathon" && (
                    <>
                      <div className="flex aspect-square w-full flex-col justify-between rounded-[2px] border border-border/60 bg-surface p-5">
                        <div className="flex items-center justify-between">
                          <Trophy className="h-6 w-6 text-warm" strokeWidth={1.75} aria-hidden="true" />
                          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                            01
                          </span>
                        </div>
                        <div className="space-y-2">
                          <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                            {t("about.deck.cards.hackathon.eyebrow")}
                          </p>
                          <h3 className="font-serif text-xl font-medium leading-tight text-foreground">
                            {t("about.deck.cards.hackathon.title")}
                          </h3>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {t("about.deck.cards.hackathon.body")}
                          </p>
                        </div>
                      </div>
                      <p className="pt-2.5 text-center font-mono text-[11px] text-muted-foreground">
                        {t("about.deck.cards.hackathon.caption")}
                      </p>
                    </>
                  )}

                  {id === "experience" && (
                    <>
                      <div className="flex aspect-square w-full flex-col justify-between rounded-[2px] border border-border/60 bg-surface p-5">
                        <div className="flex items-center justify-between">
                          <Code2 className="h-6 w-6 text-accent" strokeWidth={1.75} aria-hidden="true" />
                          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                            02
                          </span>
                        </div>
                        <div className="space-y-2">
                          <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                            {t("about.deck.cards.experience.eyebrow")}
                          </p>
                          <h3 className="font-serif text-xl font-medium leading-tight text-foreground">
                            {t("about.deck.cards.experience.title")}
                          </h3>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {t("about.deck.cards.experience.body")}
                          </p>
                        </div>
                      </div>
                      <p className="pt-2.5 text-center font-mono text-[11px] text-muted-foreground">
                        {t("about.deck.cards.experience.caption")}
                      </p>
                    </>
                  )}

                  {id === "study" && (
                    <>
                      <div className="flex aspect-square w-full flex-col justify-between rounded-[2px] border border-border/60 bg-surface p-5">
                        <div className="flex items-center justify-between">
                          <GraduationCap
                            className="h-6 w-6 text-accent"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                            03
                          </span>
                        </div>
                        <div className="space-y-2">
                          <p className="font-mono text-[11px] uppercase tracking-wider text-accent">
                            {t("about.deck.cards.study.eyebrow")}
                          </p>
                          <h3 className="font-serif text-xl font-medium leading-tight text-foreground">
                            {t("about.deck.cards.study.title")}
                          </h3>
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            {t("about.deck.cards.study.body")}
                          </p>
                        </div>
                      </div>
                      <p className="pt-2.5 text-center font-mono text-[11px] text-muted-foreground">
                        {t("about.deck.cards.study.caption")}
                      </p>
                    </>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Quiet progress dots + shuffle controls */}
          <div className="relative z-10 mt-9 flex items-center gap-3 font-mono text-[11px] text-muted-foreground">
            <div className="flex items-center gap-1.5">
              {INITIAL_ORDER.map((cardId) => {
                const isActive = cardId === activeCardId;
                return (
                  <button
                    key={cardId}
                    type="button"
                    onClick={() => bringToTop(cardId)}
                    aria-label={t(`about.deck.cards.${cardId}.caption`)}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-200",
                      isActive
                        ? "w-5 bg-accent"
                        : "w-1.5 bg-border hover:bg-muted-foreground/60"
                    )}
                  />
                );
              })}
            </div>
            <span className="tabular-nums">
              {topIndex}/{order.length}
            </span>
            <button
              type="button"
              onClick={cycleTop}
              aria-label={t("about.deck.shuffle")}
              title={t("about.deck.shuffle")}
              className="inline-flex h-7 w-7 items-center justify-center rounded-ui border border-border bg-surface-elevated text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
            >
              <Shuffle className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
