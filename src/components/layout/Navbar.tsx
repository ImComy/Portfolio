"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { profile } from "@/data/profile";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { href: "/#about-heading", label: "About" },
  { href: "/#experience-heading", label: "Experience" },
  { href: "/#stack-heading", label: "Stack" },
  { href: "/projects", label: "Projects" },
];

const NAV_BAND_HEIGHT = 64;

/**
 * Adaptive navbar with 3 clean states using strictly semantic palette tokens:
 * 1. Top of page over pixel art (`overPixel && !scrolled`): completely backgroundless.
 * 2. Scrolled over any `[data-pixel-surface]` section: airy translucent frosted glass + bottom border.
 * 3. Over regular document body: distinct elevated `--nav` surface + bottom border.
 */
export function Navbar(): React.ReactElement {
  const pathname = usePathname();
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
      <div className="mx-auto flex max-w-editorial items-center justify-between gap-3 px-5 sm:px-8 lg:px-10">
        {/* Left: Brand Wordmark */}
        <Link
          href="/"
          className={cn(
            "inline-flex h-9 shrink-0 items-center rounded-ui px-2.5 font-sans text-sm font-semibold tracking-tight transition-all duration-300 hover:opacity-80",
            overPixel
              ? "text-scrim-foreground"
              : "text-foreground"
          )}
        >
          {profile.domain}
        </Link>

        {/* Right Group (Desktop): Segmented Links + Theme + Resume */}
        <div className="flex items-center gap-2">
          <nav
            aria-label="Primary navigation"
            className={cn(
              "hidden h-9 items-center gap-0.5 rounded-ui border p-1 transition-all duration-300 md:flex",
              pillSurface
            )}
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === "/projects" && pathname.startsWith("/projects");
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
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <ThemeToggle
            className={cn(
              "h-9 w-9 rounded-ui border transition-all duration-300",
              pillSurface,
              overPixel ? "hover:bg-scrim-foreground/25" : "hover:bg-foreground/5"
            )}
          />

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
            <span>Resume</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-75" strokeWidth={1.75} aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-ui border transition-all duration-300 md:hidden",
              pillSurface,
              overPixel ? "hover:bg-scrim-foreground/25" : "hover:bg-foreground/5"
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

      {/* Mobile Dropdown Panel */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className={cn(
            "mx-5 mt-2 rounded-ui border p-1.5 shadow-lg backdrop-blur-md md:hidden",
            overPixel
              ? "border-scrim-foreground/25 bg-scrim/60 text-scrim-foreground"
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
                {link.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
