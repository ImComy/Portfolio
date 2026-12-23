"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { type AudioMood, type AudioTrackSlot } from "@/types/companion";
import { useI18n } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

const STORAGE_KEY = "imcomy-audio-muted";

const TRACK_SLOTS: AudioTrackSlot[] = [
  { mood: "day", label: "Day", description: "Quiet breeze & warm keys", src: null },
  { mood: "rain", label: "Rain", description: "Soft window rain loop", src: null },
  { mood: "night", label: "Night", description: "Late focus ambience", src: null },
];

/**
 * Persistent ambient audio deck stub.
 * - Muted by default (zero autoplay violations).
 * - Ready to wire mood-synced playlists with crossfades via `TRACK_SLOTS[].src`.
 */
export function AudioDeck(): React.ReactElement {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [muted, setMuted] = useState(true);
  const [mood, setMood] = useState<AudioMood>("night");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "false") {
        setMuted(true); // Never autoplay on load even if previously unmuted
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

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

  const toggleMute = (): void => {
    const next = !muted;
    setMuted(next);
    try {
      localStorage.setItem(STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {open && (
        <div
          role="dialog"
          aria-label={t("audio.dialogLabel")}
          className="absolute bottom-10 right-0 w-56 rounded-ui border border-border bg-surface-elevated p-3 text-foreground shadow-sm"
        >
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium text-muted-foreground">
              {t("audio.title")}
            </span>
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={!muted}
              className="font-mono text-[11px] text-accent hover:underline"
            >
              {muted ? t("audio.unmute") : t("audio.mute")}
            </button>
          </div>

          <div className="space-y-1">
            {TRACK_SLOTS.map((slot) => {
              const active = mood === slot.mood;
              return (
                <button
                  key={slot.mood}
                  type="button"
                  onClick={() => setMood(slot.mood)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-ui px-2 py-1.5 text-left transition-colors",
                    active ? "bg-surface text-foreground" : "text-muted-foreground hover:bg-surface/70"
                  )}
                >
                  <div>
                    <div className="text-xs font-medium leading-tight">
                      {t(`audio.moods.${slot.mood}.label`)}
                    </div>
                    <div className="font-mono text-[10px] text-muted-foreground">
                      {t(`audio.moods.${slot.mood}.description`)}
                    </div>
                  </div>
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      active ? "bg-accent" : "bg-border"
                    )}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          <p className="mt-2.5 border-t border-border pt-2 font-mono text-[10px] leading-snug text-muted-foreground">
            {t("audio.stubNote")}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={muted ? t("audio.openMuted") : t("audio.openPlaying")}
        title={t("audio.title")}
        className="inline-flex h-8 items-center gap-1.5 rounded-ui border border-border bg-surface-elevated/95 px-2.5 font-mono text-[11px] text-muted-foreground backdrop-blur-sm transition-colors hover:border-foreground/25 hover:text-foreground"
      >
        {muted ? (
          <VolumeX className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
        )}
        <span className="hidden sm:inline">
          {muted ? t("audio.muted") : t(`audio.moods.${mood}.label`)}
        </span>
      </button>
    </div>
  );
}

