"use client";

import React, { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  FileText,
  Github,
  Linkedin,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { profile } from "@/data/profile";
import { skyScenes } from "@/data/sky-scenes";
import { useAtmosphere } from "@/hooks/useAtmosphere";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import {
  BOTTOM_DITHER_MASK_URI,
  TOP_DITHER_MASK_URI,
} from "@/components/sky/SkyDissolveEdge";
import { useI18n } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

type ContactTab = "email" | "links" | "availability";

export function Footer(): React.ReactElement {
  const { t } = useI18n();
  const { activeScene, activeWeather } = useAtmosphere();
  const reduced = useReducedMotion();

  const [tab, setTab] = useState<ContactTab>("email");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const scene = skyScenes[activeScene];
  const [baseSkyLayer, ...foregroundLayers] = scene.layers;
  const visibleClouds = foregroundLayers.filter(
    (l) => l.id === "day-far" || l.id === "day-cumulus" || l.id === "night-clouds-back" || l.id === "night-moon-stars"
  );

  const weatherFilterClass =
    activeWeather === "rain"
      ? "brightness-[0.8] saturate-[0.5]"
      : activeWeather === "snow"
        ? "brightness-[0.94] saturate-[0.42]"
        : activeWeather === "fog"
          ? "brightness-[0.9] saturate-[0.38]"
          : activeWeather === "cloudy"
            ? "brightness-[0.82] saturate-[0.52]"
            : activeWeather === "dusty"
              ? "sepia-[0.35] saturate-[0.85]"
              : "";

  const handleCopyEmail = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(
    subject.trim() || t("footer.defaultSubject")
  )}&body=${encodeURIComponent(message.trim())}`;

  const tabs: { id: ContactTab; label: string; desc: string }[] = [
    {
      id: "email",
      label: t("footer.tabs.email.label"),
      desc: t("footer.tabs.email.desc"),
    },
    {
      id: "links",
      label: t("footer.tabs.links.label"),
      desc: t("footer.tabs.links.desc"),
    },
    {
      id: "availability",
      label: t("footer.tabs.availability.label"),
      desc: t("footer.tabs.availability.desc"),
    },
  ];

  return (
    <footer id="contact" className="relative z-10 mt-16 w-full">
      {/* Full-bleed pixel-art sky band with alpha-masked top & bottom pixel dissolves */}
      <div
        data-pixel-surface="true"
        className="relative w-full overflow-hidden py-24 sm:py-28"
      >
        {/* Alpha-masked sky wrapper: dissolves into PageAtmosphere without blocking cursor light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            WebkitMaskImage: `${TOP_DITHER_MASK_URI}, linear-gradient(#fff, #fff)`,
            maskImage: `${TOP_DITHER_MASK_URI}, linear-gradient(#fff, #fff)`,
            WebkitMaskPosition: "left top, left 54px",
            maskPosition: "left top, left 54px",
            WebkitMaskSize: "240px 54px, 100% calc(100% - 54px)",
            maskSize: "240px 54px, 100% calc(100% - 54px)",
            WebkitMaskRepeat: "repeat-x, no-repeat",
            maskRepeat: "repeat-x, no-repeat",
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: scene.fallbackBg,
              WebkitMaskImage: `${BOTTOM_DITHER_MASK_URI}, linear-gradient(#fff, #fff)`,
              maskImage: `${BOTTOM_DITHER_MASK_URI}, linear-gradient(#fff, #fff)`,
              WebkitMaskPosition: "left bottom, left top",
              maskPosition: "left bottom, left top",
              WebkitMaskSize: "240px 54px, 100% calc(100% - 54px)",
              maskSize: "240px 54px, 100% calc(100% - 54px)",
              WebkitMaskRepeat: "repeat-x, no-repeat",
              maskRepeat: "repeat-x, no-repeat",
            }}
          >
        {/* Sky Base Layer */}
        {baseSkyLayer && (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 overflow-hidden transition-[filter] duration-700",
              weatherFilterClass
            )}
          >
            <img
              src={baseSkyLayer.src}
              alt=""
              width={576}
              height={324}
              loading="lazy"
              className="pixel-art h-full w-full select-none object-cover"
            />
          </div>
        )}

        {/* Gently drifting pixel clouds behind the contact card */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 overflow-hidden transition-[filter] duration-700",
            weatherFilterClass
          )}
        >
          {visibleClouds.map((layer) => {
            const drifting = Boolean(layer.driftSeconds && layer.driftSeconds > 0) && !reduced;
            if (!drifting) {
              return (
                <img
                  key={layer.id}
                  src={layer.src}
                  alt=""
                  width={576}
                  height={324}
                  loading="lazy"
                  className="pixel-art absolute inset-0 h-full w-full select-none object-cover object-bottom"
                  style={{ opacity: layer.opacity ?? 1 }}
                />
              );
            }
            return (
              <div
                key={layer.id}
                className={cn(
                  "absolute inset-y-0 left-0 flex h-full w-[200%]",
                  layer.direction === "right" ? "animate-sky-drift-right" : "animate-sky-drift-left"
                )}
                style={{
                  animationDuration: `${Math.round((layer.driftSeconds ?? 120) * 1.15)}s`,
                  opacity: layer.opacity ?? 1,
                }}
              >
                <img
                  src={layer.src}
                  alt=""
                  width={576}
                  height={324}
                  loading="lazy"
                  className="pixel-art h-full w-1/2 select-none object-cover object-bottom"
                />
                <img
                  src={layer.src}
                  alt=""
                  width={576}
                  height={324}
                  loading="lazy"
                  className="pixel-art h-full w-1/2 -scale-x-100 select-none object-cover object-bottom"
                />
              </div>
            );
          })}
        </div>

        {/* Grounded pixel-art horizon framing the lower band */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-full overflow-hidden transition-[filter] duration-700",
            weatherFilterClass
          )}
        >
          <img
            src={`/sky/horizon/${activeScene}.png`}
            alt=""
            width={576}
            height={324}
            loading="lazy"
            className="pixel-art h-full w-full select-none object-cover object-bottom"
          />
        </div>

        {/* Subtle readability scrim for crisp white sky typography */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, hsl(var(--scrim) / 0.24) 0%, hsl(var(--scrim) / 0.14) 55%, hsl(var(--scrim) / 0.28) 100%)",
          }}
        />
          </div>
        </div>

        {/* Centered editorial content + floating Contact Preview card */}
        <div className="relative z-10 mx-auto max-w-editorial px-5 sm:px-8 lg:px-10">
          {/* Heading */}
          <div className="mx-auto max-w-xl space-y-3 text-center text-scrim-foreground">
            <h2
              className="font-serif text-[clamp(1.9rem,3.6vw,2.75rem)] font-medium leading-[1.12] tracking-tight"
              style={{ textShadow: "0 2px 14px hsl(var(--scrim) / 0.35)" }}
            >
              {t("footer.heading")}
            </h2>
            <p
              className="text-sm leading-relaxed text-scrim-foreground/90 sm:text-[15px]"
              style={{ textShadow: "0 1px 10px hsl(var(--scrim) / 0.35)" }}
            >
              {t("footer.blurb", { location: profile.location })}
            </p>
          </div>

          {/* 3-option highlight strip: compact horizontal tabs on mobile, detailed 3-col on sm+ */}
          <div className="mx-auto mt-7 grid max-w-2xl grid-cols-3 gap-2 sm:mt-8 sm:gap-5">
            {tabs.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "border-b-2 pb-2 text-center transition-all sm:border-b-0 sm:border-l-2 sm:py-1 sm:pl-3 sm:text-left rtl:sm:border-l-0 rtl:sm:border-r-2 rtl:sm:pl-0 rtl:sm:pr-3 rtl:sm:text-right",
                    active
                      ? "border-scrim-foreground text-scrim-foreground opacity-100"
                      : "border-scrim-foreground/30 text-scrim-foreground/70 hover:border-scrim-foreground/60 hover:text-scrim-foreground/90"
                  )}
                >
                  <div className="truncate text-xs font-medium leading-snug">{item.label}</div>
                  <div className="mt-0.5 hidden text-[11px] leading-snug opacity-80 sm:block">
                    {item.desc}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Floating crisp modern Contact / Email Preview Card with translucent outer halo */}
          <div className="mx-auto mt-5 max-w-2xl rounded-2xl border border-scrim-foreground/25 bg-scrim-foreground/20 p-1.5 shadow-2xl backdrop-blur-[3px] sm:mt-8 sm:p-2.5">
            <div className="overflow-hidden rounded-xl border border-border bg-surface-elevated text-foreground shadow-sm">
              {/* Top mini tab bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface/70 px-3.5 py-2.5 sm:px-4">
                <div className="flex min-w-0 items-center gap-2 font-mono text-[11px] text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0 text-accent" strokeWidth={1.75} aria-hidden="true" />
                  <span className="truncate">
                    {tab === "email"
                      ? t("footer.preview.emailTitle")
                      : tab === "links"
                        ? t("footer.preview.linksTitle")
                        : t("footer.preview.availabilityTitle")}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex max-w-full items-center gap-1 rounded-ui border border-border bg-surface-elevated px-2 py-1 font-mono text-[10px] text-muted-foreground transition-colors hover:border-foreground/25 hover:text-foreground"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 shrink-0 text-accent" strokeWidth={2} />
                      <span>{t("footer.copied")}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                      <span className="truncate">{profile.email}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Fixed-height Grid Stack: prevents layout/height jump when switching tabs */}
              <div className="grid">
                {/* Tab 1: Minimalist Email Composer Preview */}
                <div
                  aria-hidden={tab !== "email"}
                  className={cn(
                    "col-start-1 row-start-1 space-y-3 p-3.5 transition-opacity duration-150 sm:p-5",
                    tab === "email"
                      ? "visible opacity-100"
                      : "invisible pointer-events-none opacity-0"
                  )}
                >
                  <div className="divide-y divide-border/80 rounded-ui border border-border bg-background/60 text-xs">
                    <div className="flex items-center gap-2.5 px-3 py-2 sm:gap-3">
                      <span className="w-12 shrink-0 font-mono text-[11px] text-muted-foreground sm:w-14">
                        {t("footer.preview.to")}
                      </span>
                      <span className="min-w-0 truncate font-medium text-foreground">
                        {profile.shortName}
                        <span className="hidden font-mono font-normal text-muted-foreground sm:inline">
                          {" "}
                          &lt;{profile.email}&gt;
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 px-3 py-2 sm:gap-3 sm:py-1.5">
                      <label
                        htmlFor="contact-subject"
                        className="w-12 shrink-0 font-mono text-[11px] text-muted-foreground sm:w-14"
                      >
                        {t("footer.preview.subject")}
                      </label>
                      <input
                        id="contact-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder={t("footer.preview.subjectPlaceholder")}
                        className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground/70 focus:outline-none sm:text-xs"
                      />
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t("footer.preview.messagePlaceholder")}
                    className="w-full resize-none rounded-ui border border-border bg-background/60 px-3 py-2.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground/70 focus:border-accent focus:outline-none sm:text-xs"
                  />

                  <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-mono text-[10px] text-muted-foreground">
                      {t("footer.preview.replyNote")}
                    </span>
                    <a
                      href={mailtoHref}
                      tabIndex={tab === "email" ? undefined : -1}
                      className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-ui bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-90 sm:h-8 sm:w-auto"
                    >
                      <span>{t("footer.preview.send")}</span>
                      <Send className="h-3.5 w-3.5 rtl:-scale-x-100" strokeWidth={1.75} />
                    </a>
                  </div>
                </div>

                {/* Tab 2: Direct Links & CV */}
                <div
                  aria-hidden={tab !== "links"}
                  className={cn(
                    "col-start-1 row-start-1 flex flex-col justify-center divide-y divide-border p-2 transition-opacity duration-150 sm:p-3",
                    tab === "links"
                      ? "visible opacity-100"
                      : "invisible pointer-events-none opacity-0"
                  )}
                >
                  <a
                    href={profile.links.github}
                    target="_blank"
                    rel="noopener noreferrer me"
                    tabIndex={tab === "links" ? undefined : -1}
                    className="group flex items-center justify-between rounded-ui px-3 py-3 transition-colors hover:bg-surface"
                  >
                    <div className="flex items-center gap-3">
                      <Github className="h-4 w-4 text-accent" strokeWidth={1.75} />
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          {t("footer.github")}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          github.com/ImComy
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                  </a>

                  <a
                    href={profile.links.linkedin}
                    target="_blank"
                    rel="noopener noreferrer me"
                    tabIndex={tab === "links" ? undefined : -1}
                    className="group flex items-center justify-between rounded-ui px-3 py-3 transition-colors hover:bg-surface"
                  >
                    <div className="flex items-center gap-3">
                      <Linkedin className="h-4 w-4 text-accent" strokeWidth={1.75} />
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          {t("footer.linkedin")}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          linkedin.com/in/ahmedelshazly74
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                  </a>

                  <div className="flex flex-wrap items-center gap-1.5 px-3 py-2.5">
                    {[
                      { label: "WhatsApp", href: profile.links.whatsapp, me: true },
                      { label: "Telegram", href: profile.links.telegram, me: true },
                      { label: profile.phone, href: "tel:+201030137541", me: false },
                      { label: "Codeforces", href: profile.links.codeforces, me: true },
                      { label: "LeetCode", href: profile.links.leetcode, me: true },
                      { label: "Instagram", href: profile.links.instagram, me: true },
                      { label: "Facebook", href: profile.links.facebook, me: true },
                      { label: "Discord", href: profile.links.discord, me: true },
                    ].map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target={s.href.startsWith("tel:") ? undefined : "_blank"}
                        rel={s.href.startsWith("tel:") ? undefined : s.me ? "noopener noreferrer me" : "noopener noreferrer"}
                        tabIndex={tab === "links" ? undefined : -1}
                        className="inline-flex items-center gap-1 rounded-ui border border-border bg-surface px-2 py-1 font-mono text-[10px] text-muted-foreground transition-colors hover:border-accent/50 hover:text-foreground"
                      >
                        <span>{s.label}</span>
                        <ArrowUpRight className="h-2.5 w-2.5 rtl:-scale-x-100" strokeWidth={1.8} />
                      </a>
                    ))}
                  </div>

                  <a
                    href={profile.cvPath}
                    download="Ahmed-El-Shazly-CV.pdf"
                    tabIndex={tab === "links" ? undefined : -1}
                    className="group flex items-center justify-between rounded-ui px-3 py-3 transition-colors hover:bg-surface"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-warm" strokeWidth={1.75} />
                      <div>
                        <div className="text-sm font-medium text-foreground">
                          {t("footer.downloadCv")}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          Ahmed-El-Shazly-CV.pdf
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                  </a>
                </div>

                {/* Tab 3: Calm Availability & Profile Snapshot */}
                <dl
                  aria-hidden={tab !== "availability"}
                  className={cn(
                    "col-start-1 row-start-1 flex flex-col justify-center divide-y divide-border p-3.5 text-xs transition-opacity duration-150 sm:p-5",
                    tab === "availability"
                      ? "visible opacity-100"
                      : "invisible pointer-events-none opacity-0"
                  )}
                >
                  <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <dt className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} />
                      <span>{t("footer.availability.locationLabel")}</span>
                    </dt>
                    <dd className="font-medium text-foreground">{profile.location}</dd>
                  </div>
                  <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <dt className="font-mono text-[11px] text-muted-foreground">
                      {t("footer.availability.educationLabel")}
                    </dt>
                    <dd className="font-medium text-foreground sm:text-right">
                      {t("footer.availability.educationValue")}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <dt className="font-mono text-[11px] text-muted-foreground">
                      {t("footer.availability.statusLabel")}
                    </dt>
                    <dd className="inline-flex items-center gap-1.5 font-medium text-accent">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                      <span>{t("footer.availability.statusValue")}</span>
                    </dd>
                  </div>
                  <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    <dt className="font-mono text-[11px] text-muted-foreground">
                      {t("footer.availability.languagesLabel")}
                    </dt>
                    <dd className="font-medium text-foreground">
                      {profile.languages.map((lang) => `${lang.name} (${lang.level})`).join(" · ")}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Minimal grounded copyright bar underneath the bottom pixel dissolve */}
      <div className="mx-auto flex max-w-editorial flex-col justify-between gap-2 px-5 pb-16 pt-6 font-mono text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:px-8 lg:px-10">
        <span>
          © {new Date().getFullYear()} {profile.shortName} · {profile.handle}
        </span>
        <span>
          {profile.languages.map((lang) => `${lang.name} (${lang.level})`).join(" · ")}
        </span>
      </div>
    </footer>
  );
}
