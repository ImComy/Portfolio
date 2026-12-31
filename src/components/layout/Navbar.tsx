"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { profile } from "@/data/profile";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { LanguageToggle } from "@/components/layout/LanguageToggle";
import { AudioDeck } from "@/features/audio/AudioDeck";
import { useI18n } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

const NAV_LINKS: { href: string; labelKey: string; matchPrefix?: string }[] = [
  { href: "/#about-heading", labelKey: "nav.about" },
  { href: "/#stack-heading", labelKey: "nav.stack" },
  { href: "/partnerships", labelKey: "nav.experience", matchPrefix: "/partnerships" },
  { href: "/projects", labelKey: "nav.projects", matchPrefix: "/projects" },
  { href: "/certifications", labelKey: "nav.certifications", matchPrefix: "/certifications" },
  { href: "/diary", labelKey: "nav.diary", matchPrefix: "/diary" },
];

const NAV_BAND_HEIGHT = 64;

export function Navbar(): React.ReactElement {
  const pathname = usePathname();
  const { t } = useI18n();
  const isHome = pathname === "/";
  const [overPixel, setOverPixel] = useState(isHome);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const checkSurfaces = (): void => {
      setScrolled(window.scrollY > 24);
      const surfaces = document.querySelectorAll<HTMLElement>("[data-pixel-surface]");
      let hit = false;
      for (const el of Array.from(surfaces)) {
        const rect = el.getBoundingClientRect();
        if (rect.top < NAV_BAND_HEIGHT && rect.bottom > 16) {
          hit = true;
          break;
        }
      }
      setOverPixel(hit);
    };

    checkSurfaces();
    window.addEventListener("scroll", checkSurfaces, { passive: true });
    window.addEventListener("resize", checkSurfaces, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkSurfaces);
      window.removeEventListener("resize", checkSurfaces);
    };
  }, [pathname]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const atTopOverPixel = overPixel && !scrolled;

  const pillSurface = overPixel
    ? "border-nav-glass-border/20 bg-nav-glass/30 text-scrim-foreground backdrop-blur-md"
    : "border-border bg-surface-elevated/85 text-foreground";

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-all duration-300",
        atTopOverPixel
          ? "border-transparent bg-transparent py-3.5 text-scrim-foreground"
          : overPixel
            ? "border-nav-glass-border/15 bg-nav-glass/25 py-2.5 text-scrim-foreground backdrop-blur-md"
            : "border-border bg-nav/95 py-2.5 text-foreground backdrop-blur-md"
      )}
    >
      <div className="mx-auto flex max-w-editorial items-center justify-between gap-3 px-3.5 sm:px-5 lg:px-6">
        <Link
          href="/"
          className={cn(
            "inline-flex h-9 shrink-0 items-center rounded-ui px-2 font-sans text-sm font-semibold tracking-tight transition-all duration-300 hover:opacity-80",
            overPixel ? "text-scrim-foreground" : "text-foreground"
          )}
        >
          {t("nav.brand")}
        </Link>

        <div className="flex items-center gap-2 lg:gap-5">
          <nav
            aria-label={t("nav.primaryLabel")}
            className={cn(
              "hidden h-9 items-center gap-0.5 rounded-ui border p-1 transition-all duration-300 lg:flex",
              pillSurface
            )}
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                Boolean(link.matchPrefix && pathname.startsWith(link.matchPrefix));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "inline-flex h-7 items-center rounded-[4px] px-3 text-[13px] font-medium transition-colors",
                    isActive
                      ? overPixel
                        ? "bg-scrim-foreground/25 text-scrim-foreground"
                        : "bg-foreground/10 text-foreground"
                      : overPixel
                        ? "text-scrim-foreground/90 hover:bg-scrim-foreground/20 hover:text-scrim-foreground"
                        : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                  )}
                >
                  {t(link.labelKey)}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div
              className={cn(
                "inline-flex h-9 items-center gap-0.5 rounded-ui border p-1 transition-all duration-300",
                pillSurface
              )}
            >
              <LanguageToggle
                className={cn(
                  "h-7 rounded-[4px] border-transparent px-2",
                  overPixel ? "hover:bg-scrim-foreground/20" : "hover:bg-foreground/5"
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "h-4 w-px",
                  overPixel ? "bg-scrim-foreground/20" : "bg-border"
                )}
              />
              <ThemeToggle
                className={cn(
                  "h-7 w-7 rounded-[4px] border-transparent",
                  overPixel ? "hover:bg-scrim-foreground/20" : "hover:bg-foreground/5"
                )}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "h-4 w-px",
                  overPixel ? "bg-scrim-foreground/20" : "bg-border"
                )}
              />
              <AudioDeck variant="navbar" overPixel={overPixel} />
            </div>

            <a
              href={profile.cvPath}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex h-9 items-center gap-1 rounded-ui border px-3.5 text-[13px] font-medium transition-all duration-300",
                overPixel
                  ? "border-scrim-foreground bg-scrim-foreground text-scrim shadow-sm hover:opacity-90"
                  : "border-foreground bg-foreground text-background shadow-sm hover:opacity-90"
              )}
            >
              <span>{t("nav.resume")}</span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-75 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              className={cn(
                "inline-flex h-9 w-9 items-center justify-center rounded-ui border transition-all duration-300 lg:hidden",
                pillSurface,
                overPixel ? "hover:bg-nav-glass/40" : "hover:bg-foreground/5"
              )}
            >
            {mobileOpen ? (
              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
          </div>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label={t("nav.mobileLabel")}
          className={cn(
            "mx-3.5 mt-2 rounded-ui border p-1.5 shadow-lg backdrop-blur-md sm:mx-5 lg:hidden",
            overPixel
              ? "border-nav-glass-border/20 bg-scrim/60 text-scrim-foreground"
              : "border-border bg-nav/95 text-foreground"
          )}
        >
          <div className="flex flex-col gap-0.5">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "rounded-[4px] px-3 py-2 text-sm font-medium transition-colors",
                  overPixel
                    ? "text-scrim-foreground/90 hover:bg-scrim-foreground/20 hover:text-scrim-foreground"
                    : "text-foreground/90 hover:bg-foreground/5 hover:text-foreground"
                )}
              >
                {t(link.labelKey)}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
