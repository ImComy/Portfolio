"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
} from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { FlowerOrbitStage } from "@/components/home/FlowerOrbitStage";
import { profile } from "@/data/profile";

/**
 * About Me section:
 * - Left: Open borderless editorial narrative + readable icon facts + direct links & socials.
 * - Right: Interactive 3D flower with tilted solar-system orbits, dotted trails, and profile nodes.
 */
export function AboutSection(): React.ReactElement {
  const { t } = useI18n();
  const headerTextRef = useRef<HTMLDivElement>(null);
  const [avatarSize, setAvatarSize] = useState<number | null>(null);

  useEffect(() => {
    const el = headerTextRef.current;
    if (!el) return;

    const update = (): void => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) {
        const capped = window.innerWidth < 640 ? Math.min(h, 84) : h;
        setAvatarSize(capped);
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener("resize", update, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <section
      id="about-heading"
      aria-labelledby="about-title"
      className="grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-10 lg:gap-14 2xl:gap-16"
    >
      {/* Left / First: Open, calm editorial copy + quick facts + actions + socials */}
      <div className="space-y-6 md:col-span-6">
        <div className="flex items-center gap-3.5 sm:gap-5">
          <div
            className="relative h-20 w-20 shrink-0 rounded-2xl p-1 ring-1 ring-border sm:h-28 sm:w-28"
            style={
              avatarSize
                ? { width: `${avatarSize}px`, height: `${avatarSize}px` }
                : undefined
            }
          >
            <div className="relative h-full w-full overflow-hidden rounded-xl bg-surface">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent/15 via-transparent to-warm/15"
              />
              <img
                src="/pfp.png"
                alt={profile.shortName}
                width={140}
                height={140}
                className="relative h-full w-full object-cover object-top"
              />
            </div>
          </div>
          <div ref={headerTextRef} className="min-w-0 flex-1 space-y-1.5">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
              {t("about.eyebrow")}
            </p>
            <h2
              id="about-title"
              className="font-serif text-[clamp(1.5rem,2.8vw,2.15rem)] font-medium leading-[1.14] tracking-tight text-foreground"
            >
              {t("about.heading")}
            </h2>
          </div>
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
              rel="noopener noreferrer me"
              aria-label={t("about.github")}
              title={t("about.github")}
              className="inline-flex h-8 w-8 items-center justify-center rounded-ui text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              <Github className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer me"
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

      {/* Right / Second: 3D Flower & Solar-System Orbit Stage */}
      <div className="md:col-span-6">
        <FlowerOrbitStage />
      </div>
    </section>
  );
}
