import React from "react";
import { cn } from "@/lib/cn";

export interface DividerProps {
  className?: string;
}

export function Divider({ className }: DividerProps): React.ReactElement {
  return <hr className={cn("border-0 border-t border-border", className)} />;
}

