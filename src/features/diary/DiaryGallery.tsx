"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

export interface DiaryPhoto {
  src: string;
  alt: string;
}

export interface DiaryGalleryProps {
  photos: DiaryPhoto[];
}

export function DiaryGallery({ photos }: DiaryGalleryProps): React.ReactElement | null {
  const { t } = useI18n();
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [aspects, setAspects] = useState<Record<string, number>>({});
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (activeIdx === null) return;
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        setActiveIdx(null);
      } else if (e.key === "ArrowRight") {
        setActiveIdx((prev) => (prev === null ? null : (prev + 1) % photos.length));
      } else if (e.key === "ArrowLeft") {
        setActiveIdx((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIdx, photos.length]);

  if (photos.length === 0) return null;

  const targetRowH = photos.length >= 6 ? 132 : 168;
  const activePhoto = activeIdx !== null ? photos[activeIdx] : null;

  return (
    <>
      <div
        className={cn(
          "mt-4 overflow-hidden rounded-xl border border-border bg-surface/75 p-1.5 shadow-sm",
          photos.length === 1 ? "max-w-md" : "max-w-prose"
        )}
      >
        <div className="flex flex-wrap gap-1.5">
          {photos.map((photo, idx) => {
            const aspect = aspects[photo.src] ?? 1.25;
            const isSingle = photos.length === 1;

            return (
              <button
                key={photo.src}
                type="button"
                onClick={() => setActiveIdx(idx)}
                aria-label={`${t("diary.gallery.openPhoto")} ${idx + 1}`}
                style={
                  isSingle
                    ? { aspectRatio: String(aspect) }
                    : {
                        flexGrow: aspect,
                        flexBasis: `${Math.round(targetRowH * aspect)}px`,
                        aspectRatio: String(aspect),
                      }
                }
                className={cn(
                  "group relative overflow-hidden rounded-[6px] bg-surface-elevated focus-visible:outline-accent",
                  isSingle && "w-full"
                )}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  onLoad={(e) => {
                    const img = e.currentTarget;
                    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                      const r = img.naturalWidth / img.naturalHeight;
                      setAspects((prev) =>
                        prev[photo.src] === r ? prev : { ...prev, [photo.src]: r }
                      );
                    }
                  }}
                  className="block h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-scrim/0 transition-colors duration-200 group-hover:bg-scrim/20"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded bg-scrim/70 text-scrim-foreground opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 rtl:left-1.5 rtl:right-auto"
                >
                  <Expand className="h-2.5 w-2.5" strokeWidth={2} />
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Editorial Memory Stage & Filmstrip Lightbox */}
      {activePhoto &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={activePhoto.alt}
            onClick={(e) => {
              if (e.target === e.currentTarget) setActiveIdx(null);
            }}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null || photos.length <= 1) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const dx = endX - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(dx) < 40) return;
              const isRtl = document.documentElement.dir === "rtl";
              const goNext = isRtl ? dx > 0 : dx < 0;
              setActiveIdx((prev) =>
                prev === null
                  ? 0
                  : (prev + (goNext ? 1 : -1) + photos.length) % photos.length
              );
            }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-scrim/90 p-4 backdrop-blur-md sm:p-6"
          >
            {/* Subtle dot-grid backdrop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "radial-gradient(hsl(var(--scrim-foreground) / 0.35) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />

            {/* Top Floating Bar: Index + Caption Pill + Close Pill */}
            <div className="relative z-10 flex w-full max-w-4xl items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5 rounded-full border border-border/70 bg-surface-elevated/85 px-3.5 py-1.5 shadow-md backdrop-blur-md">
                <span className="shrink-0 font-mono text-[11px] font-medium tabular-nums text-accent">
                  {String((activeIdx ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(photos.length).padStart(2, "0")}
                </span>
                <span aria-hidden="true" className="h-3 w-px bg-border" />
                <span className="truncate font-mono text-[11px] text-foreground/90">
                  {activePhoto.alt}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveIdx(null)}
                aria-label={t("diary.gallery.close")}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border/70 bg-surface-elevated/85 text-foreground shadow-md backdrop-blur-md transition-colors hover:border-accent/60 hover:text-accent"
              >
                <X className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </button>
            </div>

            {/* Centerpiece Borderless Photo */}
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) setActiveIdx(null);
              }}
              className="relative z-10 flex min-h-0 w-full max-w-4xl flex-1 items-center justify-center py-4"
            >
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                className="max-h-[68dvh] w-auto max-w-full rounded-xl border border-scrim-foreground/15 object-contain shadow-2xl"
              />
            </div>

            {/* Bottom Filmstrip Thumbnails + Prev/Next Dock */}
            {photos.length > 1 ? (
              <div className="relative z-10 flex max-w-full items-center gap-1.5 rounded-2xl border border-border/80 bg-surface-elevated/90 p-1.5 shadow-xl backdrop-blur-md">
                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((prev) =>
                      prev === null ? 0 : (prev - 1 + photos.length) % photos.length
                    )
                  }
                  aria-label={t("diary.gallery.prev")}
                  className="flex h-9 w-8 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                >
                  <ChevronLeft
                    className="h-4 w-4 rtl:-scale-x-100"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                </button>

                <div className="flex items-center gap-1.5 overflow-x-auto px-0.5 py-0.5">
                  {photos.map((thumb, idx) => {
                    const isCurrent = idx === activeIdx;
                    return (
                      <button
                        key={thumb.src}
                        type="button"
                        onClick={() => setActiveIdx(idx)}
                        aria-label={`${t("diary.gallery.openPhoto")} ${idx + 1}`}
                        aria-current={isCurrent}
                        className={cn(
                          "relative h-9 w-12 shrink-0 overflow-hidden rounded-lg border transition-all duration-150",
                          isCurrent
                            ? "scale-105 border-accent ring-2 ring-accent/40"
                            : "border-border/70 opacity-55 hover:opacity-100"
                        )}
                      >
                        <img
                          src={thumb.src}
                          alt=""
                          aria-hidden="true"
                          className="h-full w-full object-cover object-top"
                        />
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setActiveIdx((prev) =>
                      prev === null ? 0 : (prev + 1) % photos.length
                    )
                  }
                  aria-label={t("diary.gallery.next")}
                  className="flex h-9 w-8 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                >
                  <ChevronRight
                    className="h-4 w-4 rtl:-scale-x-100"
                    strokeWidth={1.85}
                    aria-hidden="true"
                  />
                </button>
              </div>
            ) : (
              <div className="h-2" aria-hidden="true" />
            )}
          </div>,
          document.body
        )}
    </>
  );
}
