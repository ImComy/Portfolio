import React from "react";
import { cn } from "@/lib/cn";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Render a circular skeleton placeholder */
  circle?: boolean;
}

/**
 * Minimalist semantic loading skeleton matching the editorial palette.
 */
export function Skeleton({
  className,
  circle = false,
  ...props
}: SkeletonProps): React.ReactElement {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse bg-surface motion-reduce:animate-none",
        circle ? "rounded-full" : "rounded-ui",
        className
      )}
      {...props}
    />
  );
}

