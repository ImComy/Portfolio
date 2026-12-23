"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { cn } from "@/lib/cn";

export function Navbar(): React.ReactElement {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = (): void => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const overSky = isHome && !scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 h-14 transition-colors duration-200",
        overSky
          ? "border-b border-transparent bg-transparent text-white"
          : "border-b border-border bg-background/95 text-foreground backdrop-blur-sm"
      )}
    >
      <div className="mx-auto flex h-full max-w-editorial items-center justify-between px-5 sm:px-8 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-mono text-sm font-medium tracking-tight transition-opacity hover:opacity-80"
        >
          <span
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              overSky ? "bg-white/90" : "bg-accent"
            )}
            aria-hidden="true"
          />
          <span>{profile.domain}</span>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/projects"
            className={cn(
              "rounded-ui px-2.5 py-1 text-sm font-medium transition-colors",
              pathname.startsWith("/projects")
                ? overSky
                  ? "bg-white/15 text-white"
                  : "bg-surface text-foreground"
                : overSky
                  ? "text-white/90 hover:bg-white/10 hover:text-white"
                  : "text-muted-foreground hover:bg-surface hover:text-foreground"
            )}
          >
            Projects
          </Link>

          <a
            href={profile.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex items-center gap-0.5 rounded-ui px-2.5 py-1 text-sm font-medium transition-colors",
              overSky
                ? "text-white/90 hover:bg-white/10 hover:text-white"
                : "text-muted-foreground hover:bg-surface hover:text-foreground"
            )}
          >
            <span>CV</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-75" strokeWidth={1.75} aria-hidden="true" />
          </a>

          <ThemeToggle className={overSky ? "text-white/90 hover:text-white" : "text-foreground"} />
        </nav>
      </div>
    </header>
  );
}

