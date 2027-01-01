"use client";

import React from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { HeroSky } from "@/components/sky/HeroSky";
import { AboutSection } from "@/components/home/AboutSection";
import { WorkShowcaseSection } from "@/components/home/WorkShowcaseSection";
import { StackSection } from "@/components/home/StackSection";
import { Divider } from "@/components/ui/Divider";
import { SocialLinksDock } from "@/components/ui/SocialLinksDock";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useAtmosphere } from "@/hooks/useAtmosphere";
import { getAtmospherePalette } from "@/lib/atmosphere-palette";
import { profile } from "@/data/profile";

export function HomeView(): React.ReactElement {
  const { t } = useI18n();
  const { activeScene, activeWeather } = useAtmosphere();
  const palette = getAtmospherePalette(activeScene, activeWeather);
  const isWarmDay =
    activeScene === "day" &&
    (activeWeather === "clear" ||
      activeWeather === "partly-cloudy" ||
      activeWeather === "dusty");
  const isCoolDay = activeScene === "day" && !isWarmDay;

  return (
    <>
      <HeroSky>
        <div className="max-w-md space-y-3.5 text-scrim-foreground">
          <p className="inline-flex flex-wrap items-center gap-1.5 font-mono text-xs tracking-wide text-scrim-foreground/90">
            <span
              className={
                isWarmDay
                  ? "h-1.5 w-1.5 rounded-full bg-warm"
                  : isCoolDay
                    ? "h-1.5 w-1.5 rounded-full bg-scrim-foreground"
                    : "h-1.5 w-1.5 rounded-full bg-accent"
              }
              style={{ boxShadow: palette.particleGlow }}
              aria-hidden="true"
            />
            <span>{t("hero.buildingAt")}</span>
            <Link
              href="/partnerships/mot7km"
              className={
                isWarmDay
                  ? "font-medium text-scrim-foreground underline decoration-warm/80 underline-offset-4 transition-colors hover:text-warm"
                  : isCoolDay
                    ? "font-medium text-scrim-foreground underline decoration-scrim-foreground/65 underline-offset-4 transition-colors hover:opacity-80"
                    : "font-medium text-scrim-foreground underline decoration-accent/70 underline-offset-4 transition-colors hover:text-accent"
              }
            >
              Mot7km
            </Link>
            <span aria-hidden="true">·</span>
            <span>{t("hero.openTo")}</span>
          </p>
          <h1
            className="font-serif text-[clamp(2.25rem,4.8vw,3.5rem)] font-medium leading-[1.06] tracking-[-0.025em] text-scrim-foreground"
            style={{ textShadow: "0 2px 12px hsl(var(--scrim) / 0.35)" }}
          >
            {profile.shortName}
          </h1>
          <p
            className="text-sm leading-relaxed text-scrim-foreground/95 sm:text-[15px]"
            style={{ textShadow: "0 1px 8px hsl(var(--scrim) / 0.35)" }}
          >
            {t("hero.roleLine")}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href="/#work-heading"
              className="inline-flex items-center gap-1.5 rounded-ui bg-scrim-foreground px-3.5 py-1.5 text-xs font-medium text-scrim transition-opacity hover:opacity-90 sm:text-sm"
            >
              <span>{t("hero.exploreWork")}</span>
              <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </Link>
            <Link
              href="/#contact"
              className="inline-flex items-center gap-1.5 rounded-ui border border-scrim-foreground/30 bg-scrim/25 px-3.5 py-1.5 text-xs font-medium text-scrim-foreground backdrop-blur-[2px] transition-colors hover:bg-scrim/35 sm:text-sm"
            >
              <span>{t("hero.contact")}</span>
            </Link>
          </div>

          <SocialLinksDock variant="hero" className="pt-1" />
        </div>
      </HeroSky>

      <div className="relative z-10">
        {/* Non-sticky, section-anchored radial gradients (NO overflow-hidden, NO blur clipping — mathematically zero sharp edges) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            maskImage:
              "linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 140px, rgba(0,0,0,1) calc(100% - 140px), transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(180deg, transparent 0%, rgba(0,0,0,1) 140px, rgba(0,0,0,1) calc(100% - 140px), transparent 100%)",
          }}
        >
          {/* 1. About section — soft dual-color framing behind Polaroid stage & copy */}
          <div
            className="absolute right-[-6%] top-[-40px] h-[760px] w-[760px]"
            style={{
              background: `radial-gradient(circle, ${palette.colorA} 0%, transparent 66%)`,
              opacity: palette.meshOpacityA,
            }}
          />
          <div
            className="absolute left-[-8%] top-[20px] h-[640px] w-[640px]"
            style={{
              background: `radial-gradient(circle, ${palette.colorB} 0%, transparent 66%)`,
              opacity: palette.meshOpacityB,
            }}
          />

          {/* 2. Experience & Stack — opposing soft feather washes */}
          <div
            className="absolute left-[-4%] top-[34%] h-[720px] w-[720px]"
            style={{
              background: `radial-gradient(circle, ${palette.colorA} 0%, transparent 66%)`,
              opacity: palette.meshOpacityA * 0.85,
            }}
          />
          <div
            className="absolute right-[-6%] top-[38%] h-[680px] w-[680px]"
            style={{
              background: `radial-gradient(circle, ${palette.colorB} 0%, transparent 66%)`,
              opacity: palette.meshOpacityB * 0.9,
            }}
          />

          {/* 3. Selected Projects — centered feathered spotlight */}
          <div
            className="absolute left-1/2 top-[68%] h-[680px] w-[860px] -translate-x-1/2"
            style={{
              background: `radial-gradient(ellipse, ${palette.colorA} 0%, transparent 65%)`,
              opacity: palette.meshOpacityA * 0.8,
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-editorial px-5 pt-10 sm:px-8 sm:pt-14 lg:px-10">
          <AboutSection />

        <Divider className="my-12 sm:my-14" />

        <WorkShowcaseSection />

        <Divider className="my-12 sm:my-14" />

        <StackSection />
        </div>
      </div>
    </>
  );
}

