import React from "react";
import { Skeleton } from "@/components/ui/Skeleton";

/**
 * Next.js App Router route-level loading skeleton.
 * Matches the quiet editorial measure & hairline dividers with zero layout shift.
 */
export default function Loading(): React.ReactElement {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="mx-auto max-w-editorial px-5 pb-20 pt-28 sm:px-8 sm:pt-32 lg:px-10"
    >
      <div className="mb-10 space-y-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 w-64 sm:w-80" />
        <Skeleton className="h-4 w-full max-w-lg" />
      </div>

      <div className="divide-y divide-border border-y border-border">
        {[0, 1, 2, 3].map((row) => (
          <div
            key={row}
            className="flex flex-col justify-between gap-3 py-5 sm:flex-row sm:items-center"
          >
            <div className="space-y-2">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-3.5 w-72 max-w-[70vw]" />
            </div>
            <Skeleton className="h-3.5 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

