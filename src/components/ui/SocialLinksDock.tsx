"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowUpRight,
  Code2,
  Github,
  Globe,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  MessageSquare,
  MoreHorizontal,
  Phone,
  Send,
  Terminal,
} from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { profile } from "@/data/profile";
import { cn } from "@/lib/cn";

export interface SocialLinksDockProps {
  variant?: "default" | "hero";
  className?: string;
}

export function SocialLinksDock({
  variant = "default",
  className,
}: SocialLinksDockProps): React.ReactElement {
  const { t } = useI18n();
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });

  const updatePos = useCallback((): void => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuW = 208;
    const left = Math.max(
      12,
      Math.min(window.innerWidth - menuW - 12, rect.left)
    );
    setMenuPos({
      top: Math.round(rect.bottom + 8),
      left: Math.round(left),
    });
  }, []);

  useEffect(() => {
    if (!moreOpen) return;
    updatePos();

    const onOutside = (e: MouseEvent): void => {
      const target = e.target as Node;
      if (
        !btnRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setMoreOpen(false);
      }
    };
    const onEscape = (e: KeyboardEvent): void => {
      if (e.key === "Escape") setMoreOpen(false);
    };
    const onScrollOrResize = (): void => updatePos();

    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEscape);
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEscape);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [moreOpen, updatePos]);

  const isHero = variant === "hero";
  const btnClass = isHero
    ? "inline-flex h-8 w-8 items-center justify-center rounded-ui text-scrim-foreground/85 transition-colors hover:bg-scrim-foreground/15 hover:text-scrim-foreground"
    : "inline-flex h-8 w-8 items-center justify-center rounded-ui text-muted-foreground transition-colors hover:bg-surface hover:text-foreground";

  return (
    <div className={cn("flex w-fit max-w-full flex-wrap items-center gap-1", className)}>
      {[
        { label: t("about.email"), href: `mailto:${profile.email}`, Icon: Mail, me: false },
        { label: profile.phone, href: "tel:+201030137541", Icon: Phone, me: false },
        { label: t("about.github"), href: profile.links.github, Icon: Github, me: true },
        { label: t("about.linkedin"), href: profile.links.linkedin, Icon: Linkedin, me: true },
        { label: "WhatsApp", href: profile.links.whatsapp, Icon: MessageCircle, me: true },
      ].map(({ label, href, Icon, me }) => {
        const isExternal = href.startsWith("http");
        return (
          <a
            key={label}
            href={href}
            target={isExternal ? "_blank" : undefined}
            rel={isExternal ? (me ? "noopener noreferrer me" : "noopener noreferrer") : undefined}
            aria-label={label}
            title={label}
            className={btnClass}
          >
            <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
        );
      })}

      <button
        ref={btnRef}
        type="button"
        onClick={() => setMoreOpen((v) => !v)}
        aria-expanded={moreOpen}
        aria-label={t("about.moreLinks")}
        title={t("about.moreLinks")}
        className={btnClass}
      >
        <MoreHorizontal className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
      </button>

      {/* Portaled popover so HeroSky's overflow-hidden never clips it */}
      {moreOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{ top: `${menuPos.top}px`, left: `${menuPos.left}px` }}
            className="fixed z-50 w-52 overflow-hidden rounded-xl border border-border bg-surface-elevated p-1.5 text-foreground shadow-xl"
          >
            {[
              { label: "Telegram", href: profile.links.telegram, Icon: Send, me: true },
              { label: "Codeforces", href: profile.links.codeforces, Icon: Code2, me: true },
              { label: "LeetCode", href: profile.links.leetcode, Icon: Terminal, me: true },
              { label: "Instagram", href: profile.links.instagram, Icon: Instagram, me: true },
              { label: "Facebook", href: profile.links.facebook, Icon: Globe, me: true },
              { label: "Discord", href: profile.links.discord, Icon: MessageSquare, me: true },
            ].map(({ label, href, Icon, me }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel={me ? "noopener noreferrer me" : "noopener noreferrer"}
                onClick={() => setMoreOpen(false)}
                className="flex items-center justify-between rounded-lg px-2.5 py-1.5 font-mono text-[11px] text-foreground/85 transition-colors hover:bg-surface hover:text-accent"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Icon
                    className="h-3.5 w-3.5 shrink-0 text-accent"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="truncate">{label}</span>
                </span>
                <ArrowUpRight
                  className="h-3 w-3 shrink-0 opacity-60 rtl:-scale-x-100"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}
