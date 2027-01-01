"use client";

import React, { useEffect, useState } from "react";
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

  const gridClass =
    photos.length === 1
      ? "grid-cols-1 max-w-md"
      : photos.length === 2
        ? "grid-cols-2"
        : "grid-cols-2 sm:grid-cols-3";

  const activePhoto = activeIdx !== null ? photos[activeIdx] : null;

  return (
    <>
      <div className="mt-4 max-w-prose overflow-hidden rounded-xl border border-border bg-surface/65 p-2 shadow-sm">
        <div className={cn("grid gap-2", gridClass)}>
          {photos.map((photo, idx) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`${t("diary.gallery.openPhoto")} ${idx + 1}`}
              className={cn(
                "group relative overflow-hidden rounded-lg border border-border/80 bg-surface-elevated text-left focus-visible:outline-accent",
                photos.length === 1 ? "aspect-[16/10]" : "aspect-[4/3]",
                photos.length === 3 && idx === 0 && "col-span-2 sm:col-span-1"
              )}
            >
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.04]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-scrim/0 transition-colors duration-200 group-hover:bg-scrim/20"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1.5 left-1.5 rounded bg-scrim/70 px-1.5 py-0.5 font-mono text-[9.5px] tabular-nums text-scrim-foreground backdrop-blur-sm rtl:left-auto rtl:right-1.5"
              >
                {String(idx + 1).padStart(2, "0")}
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-md bg-scrim/70 text-scrim-foreground opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 rtl:left-1.5 rtl:right-auto"
              >
                <Expand className="h-3 w-3" strokeWidth={1.85} />
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-scrim/85 p-4 backdrop-blur-sm sm:p-8"
          >
            <div className="relative flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-surface-elevated shadow-2xl">
              {/* Top bar */}
              <div className="flex items-center justify-between border-b border-border bg-nav/80 px-4 py-2.5">
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {String((activeIdx ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(photos.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveIdx(null)}
                  aria-label={t("diary.gallery.close")}
                  className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                >
                  <X className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                </button>
              </div>

              {/* Image stage */}
              <div className="relative flex min-h-0 flex-1 items-center justify-center bg-scrim p-2 sm:p-4">
                <img
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  className="max-h-[72dvh] w-auto rounded-lg object-contain"
                />

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx((prev) =>
                          prev === null ? 0 : (prev - 1 + photos.length) % photos.length
                        )
                      }
                      aria-label={t("diary.gallery.prev")}
                      className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface-elevated/90 text-foreground shadow-md backdrop-blur-sm transition-transform hover:scale-105 rtl:left-auto rtl:right-3"
                    >
                      <ChevronLeft
                        className="h-4 w-4 rtl:-scale-x-100"
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIdx((prev) =>
                          prev === null ? 0 : (prev + 1) % photos.length
                        )
                      }
                      aria-label={t("diary.gallery.next")}
                      className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-surface-elevated/90 text-foreground shadow-md backdrop-blur-sm transition-transform hover:scale-105 rtl:left-3 rtl:right-auto"
                    >
                      <ChevronRight
                        className="h-4 w-4 rtl:-scale-x-100"
                        strokeWidth={1.85}
                        aria-hidden="true"
                      />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
