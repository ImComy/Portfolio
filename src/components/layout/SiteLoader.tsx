"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  completeBoot,
  markAssetLoaded,
  markRouteVisited,
  setBootProgress,
  setBootStage,
} from "@/store/slices/appSlice";
import { useI18n } from "@/components/layout/LocaleProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/cn";

const SESSION_KEY = "imcomy-boot-cached-v1";

/** Critical assets preloaded into browser cache & recorded in Redux on first visit */
const CRITICAL_ASSETS = [
  "/sky/day/1.png",
  "/sky/day/2.png",
  "/sky/day/3.png",
  "/sky/day/4.png",
  "/sky/day/sun.png",
  "/sky/night/1.png",
  "/sky/night/2.png",
  "/sky/night/3.png",
  "/sky/night/4.png",
  "/sky/horizon/day.png",
  "/sky/horizon/night.png",
  "/pfp.png",
  "/cat/sprite.png",
  "/cat/bed.png",
  "/cat/bed-green.png",
  "/cat/bowl.png",
  "/cat/water.png",
  "/cat/ball.png",
  "/cat/yarn.png",
];

function preloadImage(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => resolve(src);
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

/**
 * Minimalist editorial boot loader:
 * - Preloads sky, horizon, portrait, and cat sprite assets and caches their status in Redux.
 * - Also tracks visited App Router routes in Redux so navigation stays cached & instant.
 * - Runs once per session (sessionStorage flag + Redux state) with a safe timeout fallback.
 */
export function SiteLoader(): React.ReactElement | null {
  const { t } = useI18n();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const reduced = useReducedMotion();

  const { bootComplete, bootProgress, bootStage, atmosphereReady, loadedAssets } =
    useAppSelector((s) => s.app);
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);
  const assetsDoneRef = React.useRef(false);
  const finishFnRef = React.useRef<(() => void) | null>(null);
  const atmosphereReadyRef = React.useRef(atmosphereReady);
  atmosphereReadyRef.current = atmosphereReady;

  // Track every visited route inside Redux cache
  useEffect(() => {
    if (pathname) {
      dispatch(markRouteVisited(pathname));
    }
  }, [pathname, dispatch]);

  // As soon as atmosphere settles AFTER assets are ready, reveal the exact final sky with zero flash
  useEffect(() => {
    if (atmosphereReady && assetsDoneRef.current && finishFnRef.current) {
      finishFnRef.current();
    }
  }, [atmosphereReady]);

  useEffect(() => {
    if (bootComplete) {
      setVisible(false);
      return;
    }

    // Returning tab/refresh within the same session skips blocking splash
    let alreadyCached = false;
    try {
      alreadyCached = window.sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      alreadyCached = false;
    }

    let cancelled = false;
    let done = 0;
    const total = CRITICAL_ASSETS.length;

    let finished = false;
    const finish = (): void => {
      if (cancelled || finished) return;
      finished = true;
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore storage errors
      }
      dispatch(completeBoot());
      if (reduced || alreadyCached) {
        setVisible(false);
      } else {
        setFading(true);
        window.setTimeout(() => {
          if (!cancelled) setVisible(false);
        }, 360);
      }
    };
    finishFnRef.current = finish;

    if (alreadyCached) {
      // Quietly warm Redux cache in the background without showing splash again
      void Promise.all(
        CRITICAL_ASSETS.map((src) =>
          preloadImage(src).then((url) => {
            if (!cancelled) dispatch(markAssetLoaded(url));
          })
        )
      );
      finish();
      return;
    }

    dispatch(setBootStage("sky"));

    // Hard safety cap so slow/offline weather APIs never stall the user
    const safetyTimer = window.setTimeout(finish, 3200);

    void Promise.all(
      CRITICAL_ASSETS.map((src) =>
        preloadImage(src).then((url) => {
          if (cancelled) return;
          done += 1;
          dispatch(markAssetLoaded(url));
          const pct = Math.round((done / total) * 100);
          dispatch(setBootProgress(pct));
          if (pct >= 55 && pct < 95) {
            dispatch(setBootStage("companions"));
          } else if (pct >= 95) {
            dispatch(setBootStage("ready"));
          }
        })
      )
    ).then(() => {
      assetsDoneRef.current = true;
      if (atmosphereReadyRef.current) {
        window.clearTimeout(safetyTimer);
        window.setTimeout(finish, reduced ? 0 : 120);
      }
      // Otherwise wait for the `atmosphereReady` effect (or safetyTimer) to reveal the exact final sky
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, [bootComplete, dispatch, reduced]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={t("loader.ariaLabel")}
      className={cn(
        "fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background px-6 transition-opacity duration-300",
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      )}
    >
      <div className="flex w-full max-w-xs flex-col items-center space-y-5 text-center">
        <div className="space-y-1.5">
          <p className="font-serif text-2xl font-medium tracking-tight text-foreground">
            imcomy.dev
          </p>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            {t(`loader.stages.${bootStage}`)}
          </p>
        </div>

        {/* Crisp minimal progress hairline */}
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-border">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-150 ease-out"
            style={{ width: `${bootProgress}%` }}
          />
        </div>

        <p className="font-mono text-[10px] tabular-nums text-muted-foreground">
          {bootProgress}% · {Object.keys(loadedAssets).length}/{CRITICAL_ASSETS.length}
        </p>
      </div>
    </div>
  );
}

