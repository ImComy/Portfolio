"use client";

import { useEffect, useState } from "react";

/**
 * Returns true when the user has scrolled past a deep threshold so persistent
 * companions (like the pixel cat) can park cleanly and never obstruct reading.
 */
export function useScrollPark(thresholdPx = 680): boolean {
  const [parked, setParked] = useState(false);

  useEffect(() => {
    const onScroll = (): void => {
      setParked(window.scrollY > thresholdPx);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [thresholdPx]);

  return parked;
}

