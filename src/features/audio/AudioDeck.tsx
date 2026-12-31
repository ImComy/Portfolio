"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Disc3,
  Pause,
  Play,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { CALM_PLAYLIST } from "@/data/playlist";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const VOLUME_STORAGE_KEY = "imcomy-audio-volume";

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function readTokenHsl(tokenName: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue(tokenName).trim();
  return raw || fallback;
}

/**
 * Tactile Vinyl Turntable & Live Web Audio Spectrum Player.
 * - Plays a curated calm playlist from `public/audio/` (never autoplays).
 * - Smooth spinning record with concentric grooves + pivoting tone-arm needle.
 * - Live frequency spectrum visualizer synced to real audio playback.
 * - Scrubbable hairline progress bar, shuffle, mute/volume, and track selector.
 */
interface AudioDeckProps {
  variant?: "floating" | "navbar";
  overPixel?: boolean;
}

export function AudioDeck({
  variant = "floating",
  overPixel = false,
}: AudioDeckProps): React.ReactElement {
  const { t } = useI18n();
  const reduced = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  const track = CALM_PLAYLIST[trackIndex] ?? CALM_PLAYLIST[0];

  // Restore saved volume safely (never autoplay!)
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(VOLUME_STORAGE_KEY);
      if (saved !== null) {
        const parsed = Number(saved);
        if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
          setVolume(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Keep audio element volume/mute in sync
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = muted ? 0 : volume;
  }, [volume, muted]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent): void => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent): void => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  // Lazily wire Web Audio API analyser on first user playback gesture
  const ensureAnalyser = useCallback((): void => {
    const audio = audioRef.current;
    if (!audio || audioCtxRef.current) return;
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.82;
      const src = ctx.createMediaElementSource(audio);
      src.connect(analyser);
      analyser.connect(ctx.destination);

      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      sourceRef.current = src;
    } catch {
      // Gracefully fall back if Web Audio API is unavailable
    }
  }, []);

  // Live spectrum visualizer canvas loop
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const barCount = 24;
    const gap = 3;
    const barW = (W - gap * (barCount - 1)) / barCount;
    const data = new Uint8Array(analyserRef.current?.frequencyBinCount ?? 32);

    let rafId = 0;

    const draw = (now: number): void => {
      ctx.clearRect(0, 0, W, H);
      const accentHsl = readTokenHsl("--accent", "211 65% 42%");
      const warmHsl = readTokenHsl("--warm", "26 70% 52%");

      if (isPlaying && analyserRef.current && !reduced) {
        analyserRef.current.getByteFrequencyData(data);
      }

      for (let i = 0; i < barCount; i++) {
        let level: number;
        if (isPlaying && analyserRef.current && !reduced) {
          const idx = Math.min(data.length - 1, Math.floor((i / barCount) * (data.length * 0.72)));
          level = Math.max(0.12, data[idx] / 255);
        } else if (isPlaying && !reduced) {
          level = 0.25 + 0.35 * Math.abs(Math.sin(now * 0.004 + i * 0.45));
        } else {
          level = 0.14 + 0.08 * Math.sin(i * 0.7);
        }

        const barH = Math.max(3, Math.round(level * (H - 4)));
        const x = i * (barW + gap);
        const y = H - barH;
        const mix = i / (barCount - 1);

        ctx.fillStyle =
          mix > 0.65
            ? `hsl(${warmHsl} / ${(0.45 + level * 0.5).toFixed(2)})`
            : `hsl(${accentHsl} / ${(0.42 + level * 0.52).toFixed(2)})`;
        ctx.beginPath();
        ctx.roundRect(x, y, barW, barH, 2);
        ctx.fill();
      }

      if (isPlaying && !reduced) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw(performance.now());
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [open, isPlaying, reduced, trackIndex]);

  const togglePlay = async (): Promise<void> => {
    const audio = audioRef.current;
    if (!audio) return;
    ensureAnalyser();

    if (audioCtxRef.current?.state === "suspended") {
      await audioCtxRef.current.resume().catch(() => undefined);
    }

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  const playTrackIndex = useCallback(
    async (index: number, autoStart = true): Promise<void> => {
      const nextIdx = (index + CALM_PLAYLIST.length) % CALM_PLAYLIST.length;
      setTrackIndex(nextIdx);
      setCurrentTime(0);
      setDuration(0);

      if (!autoStart) {
        setIsPlaying(false);
        return;
      }

      ensureAnalyser();
      window.setTimeout(async () => {
        const audio = audioRef.current;
        if (!audio) return;
        if (audioCtxRef.current?.state === "suspended") {
          await audioCtxRef.current.resume().catch(() => undefined);
        }
        try {
          await audio.play();
          setIsPlaying(true);
        } catch {
          setIsPlaying(false);
        }
      }, 40);
    },
    [ensureAnalyser]
  );

  const handleNext = useCallback((): void => {
    if (shuffle && CALM_PLAYLIST.length > 1) {
      let next = trackIndex;
      while (next === trackIndex) {
        next = Math.floor(Math.random() * CALM_PLAYLIST.length);
      }
      void playTrackIndex(next, isPlaying);
    } else {
      void playTrackIndex(trackIndex + 1, isPlaying);
    }
  }, [shuffle, trackIndex, isPlaying, playTrackIndex]);

  const handlePrev = (): void => {
    const audio = audioRef.current;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    void playTrackIndex(trackIndex - 1, isPlaying);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>): void => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * duration;
    setCurrentTime(audio.currentTime);
  };

  const handleVolumeChange = (nextVol: number): void => {
    setVolume(nextVol);
    if (nextVol > 0 && muted) setMuted(false);
    try {
      window.localStorage.setItem(VOLUME_STORAGE_KEY, String(nextVol));
    } catch {
      // Ignore storage errors
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div ref={containerRef} className="relative">
      {/* Hidden persistent HTML5 Audio element (never autoplays) */}
      <audio
        ref={audioRef}
        src={track.src}
        preload="none"
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => void playTrackIndex(
          shuffle
            ? (trackIndex + 1 + Math.floor(Math.random() * (CALM_PLAYLIST.length - 1))) %
                CALM_PLAYLIST.length
            : trackIndex + 1,
          true
        )}
      />

      {/* Visually Engaging Turntable Music Player Popup */}
      {open && (
        <div
          role="dialog"
          aria-label={t("audio.dialogLabel")}
          className={cn(
            "z-50 w-[300px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border border-border bg-surface-elevated text-foreground shadow-xl sm:w-[320px]",
            variant === "navbar"
              ? "fixed right-3 top-14 rtl:left-3 rtl:right-auto sm:absolute sm:right-0 sm:top-10 sm:rtl:left-0 sm:rtl:right-auto"
              : "absolute bottom-10 right-0 rtl:left-0 rtl:right-auto"
          )}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-nav/70 px-3.5 py-2">
            <div className="flex items-center gap-1.5">
              <Disc3
                className={cn(
                  "h-3.5 w-3.5 text-accent",
                  isPlaying && !reduced && "animate-vinyl-spin"
                )}
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {t("audio.title")}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t("audio.close")}
              className="rounded-[4px] p-0.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>

          {/* Turntable Stage */}
          <div className="relative overflow-hidden bg-surface/65 px-4 pb-3 pt-4">
            {/* Soft ambient vinyl backdrop glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-35 blur-2xl"
              style={{
                background: isPlaying
                  ? "radial-gradient(circle, hsl(var(--accent)) 0%, hsl(var(--warm)) 65%, transparent 100%)"
                  : "radial-gradient(circle, hsl(var(--accent) / 0.5) 0%, transparent 72%)",
              }}
            />

            <div className="relative flex items-center gap-3.5">
              {/* Spinning Vinyl Disc + Pivoting Tone Arm */}
              <div className="relative h-[86px] w-[96px] shrink-0">
                <button
                  type="button"
                  onClick={() => void togglePlay()}
                  aria-label={isPlaying ? t("audio.pause") : t("audio.play")}
                  className="group relative flex h-[84px] w-[84px] items-center justify-center rounded-full border border-border bg-scrim shadow-md transition-transform hover:scale-[1.03]"
                >
                  <div
                    className={cn(
                      "relative flex h-full w-full items-center justify-center rounded-full",
                      !reduced && "animate-vinyl-spin"
                    )}
                    style={{
                      animationPlayState: isPlaying ? "running" : "paused",
                      background:
                        "repeating-radial-gradient(circle, hsl(var(--scrim)) 0px, hsl(var(--scrim)) 3px, hsl(var(--foreground) / 0.08) 4px, hsl(var(--scrim)) 5px)",
                    }}
                  >
                    {/* Center vinyl label */}
                    <div
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-scrim-foreground/25"
                      style={{
                        background:
                          "linear-gradient(135deg, hsl(var(--accent)) 0%, hsl(var(--warm)) 100%)",
                      }}
                    >
                      <span className="h-2 w-2 rounded-full bg-surface-elevated" />
                    </div>
                  </div>
                </button>

                {/* Pivoting tone-arm needle */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-1 right-0 h-14 w-[2px] origin-top rounded-full bg-foreground/70 transition-transform duration-500 ease-out"
                  style={{
                    transform: isPlaying ? "rotate(24deg)" : "rotate(-4deg)",
                  }}
                >
                  <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-border bg-surface-elevated" />
                  <span className="absolute bottom-0 left-1/2 h-2 w-1.5 -translate-x-1/2 rounded-[1px] bg-accent" />
                </div>
              </div>

              {/* Track Info + Live Frequency Visualizer */}
              <div className="min-w-0 flex-1 space-y-2">
                <div className="min-w-0">
                  <p className="truncate font-serif text-base font-medium leading-tight text-foreground">
                    {track.title}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{track.artist}</p>
                  <p className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-accent">
                    {track.vibe}
                  </p>
                </div>

                {/* Live Web Audio Spectrum Canvas */}
                <canvas
                  ref={canvasRef}
                  width={172}
                  height={28}
                  aria-hidden="true"
                  className="block h-7 w-full"
                />
              </div>
            </div>

            {/* Scrubbable Progress Hairline */}
            <div className="mt-3.5 space-y-1">
              <div
                role="slider"
                tabIndex={0}
                aria-label={t("audio.seek")}
                aria-valuemin={0}
                aria-valuemax={Math.round(duration || 100)}
                aria-valuenow={Math.round(currentTime)}
                onClick={handleSeek}
                className="group relative h-2 w-full cursor-pointer py-[3px]"
              >
                <div className="h-[2px] w-full overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full rounded-full bg-accent transition-[width] duration-100"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between font-mono text-[10px] tabular-nums text-muted-foreground">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Tactile Transport Controls */}
            <div className="mt-2.5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setShuffle((s) => !s)}
                aria-pressed={shuffle}
                aria-label={t("audio.shuffle")}
                title={t("audio.shuffle")}
                className={cn(
                  "inline-flex h-7 w-7 items-center justify-center rounded-ui transition-colors",
                  shuffle
                    ? "bg-accent/15 text-accent"
                    : "text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                )}
              >
                <Shuffle className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label={t("audio.prev")}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-ui text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
                >
                  <SkipBack className="h-4 w-4 rtl:-scale-x-100" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={() => void togglePlay()}
                  aria-label={isPlaying ? t("audio.pause") : t("audio.play")}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-foreground text-background shadow-sm transition-transform hover:scale-105"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4 fill-current" strokeWidth={1.75} />
                  ) : (
                    <Play className="h-4 w-4 translate-x-[1px] fill-current rtl:-translate-x-[1px] rtl:-scale-x-100" strokeWidth={1.75} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label={t("audio.next")}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-ui text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
                >
                  <SkipForward className="h-4 w-4 rtl:-scale-x-100" strokeWidth={1.75} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? t("audio.unmute") : t("audio.mute")}
                className="inline-flex h-7 w-7 items-center justify-center rounded-ui text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground"
              >
                {muted || volume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5" strokeWidth={1.75} />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
              </button>
            </div>

            {/* Slim Volume Slider */}
            <div className="mt-2 flex items-center gap-2">
              <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                {t("audio.volume")}
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.02}
                value={muted ? 0 : volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label={t("audio.volume")}
                className="h-1 flex-1 cursor-pointer accent-accent"
              />
            </div>
          </div>

          {/* Scrollable Curated Tracklist */}
          <div className="max-h-40 divide-y divide-border/70 overflow-y-auto border-t border-border">
            {CALM_PLAYLIST.map((item, idx) => {
              const active = idx === trackIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => void playTrackIndex(idx, true)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 px-3.5 py-2 text-left transition-colors",
                    active ? "bg-surface text-foreground" : "text-muted-foreground hover:bg-surface/60"
                  )}
                >
                  <div className="min-w-0">
                    <div
                      className={cn(
                        "truncate text-xs leading-tight",
                        active ? "font-medium text-accent" : "font-normal text-foreground/85"
                      )}
                    >
                      {item.title}
                    </div>
                    <div className="truncate font-mono text-[10px] text-muted-foreground">
                      {item.artist}
                    </div>
                  </div>
                  {active && isPlaying ? (
                    <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                      <span className={cn("h-full w-[2px] rounded-full bg-accent", !reduced && "animate-eq-bar")} />
                      <span
                        className={cn("h-full w-[2px] rounded-full bg-accent", !reduced && "animate-eq-bar")}
                        style={{ animationDelay: "0.25s" }}
                      />
                      <span
                        className={cn("h-full w-[2px] rounded-full bg-warm", !reduced && "animate-eq-bar")}
                        style={{ animationDelay: "0.45s" }}
                      />
                    </span>
                  ) : (
                    <span className="font-mono text-[9px] tabular-nums text-muted-foreground/70">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Trigger Button: compact navbar icon or floating bottom-right pill */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={isPlaying ? t("audio.openPlaying") : t("audio.openMuted")}
        title={isPlaying ? `${t("audio.title")} — ${track.title}` : t("audio.title")}
        className={cn(
          variant === "navbar"
            ? cn(
                "inline-flex h-7 w-7 items-center justify-center rounded-[4px] border border-transparent transition-colors",
                overPixel
                  ? "text-scrim-foreground hover:bg-scrim-foreground/20"
                  : "text-foreground hover:bg-foreground/5"
              )
            : "inline-flex h-8 items-center gap-1.5 rounded-ui border border-border bg-surface-elevated/95 px-2.5 font-mono text-[11px] text-muted-foreground backdrop-blur-sm transition-colors hover:border-foreground/25 hover:text-foreground"
        )}
      >
        {isPlaying ? (
          <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
            <span className={cn("h-full w-[2px] rounded-full bg-accent", !reduced && "animate-eq-bar")} />
            <span
              className={cn("h-full w-[2px] rounded-full bg-accent", !reduced && "animate-eq-bar")}
              style={{ animationDelay: "0.2s" }}
            />
            <span
              className={cn("h-full w-[2px] rounded-full bg-warm", !reduced && "animate-eq-bar")}
              style={{ animationDelay: "0.4s" }}
            />
          </span>
        ) : (
          <Disc3 className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        )}
        {variant === "floating" && (
          <span className="hidden max-w-[96px] truncate sm:inline">
            {isPlaying ? track.title : t("audio.muted")}
          </span>
        )}
      </button>
    </div>
  );
}
