import React from "react";
import { cn } from "@/lib/cn";

export interface TagProps {
  children: React.ReactNode;
  className?: string;
}

export function Tag({ children, className }: TagProps): React.ReactElement {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-ui border border-border bg-surface px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground",
        className
      )}
    >
      {children}
    </span>
  );
}

