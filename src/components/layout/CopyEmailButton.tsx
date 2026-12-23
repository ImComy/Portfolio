"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

export interface CopyEmailButtonProps {
  email: string;
  className?: string;
}

export function CopyEmailButton({ email, className }: CopyEmailButtonProps): React.ReactElement {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? t("footer.copied") : t("footer.copyEmail", { email })}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-ui border border-border bg-surface px-2.5 py-1 font-mono text-xs text-foreground transition-colors hover:border-foreground/30 hover:bg-surface-elevated",
        className
      )}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-accent" strokeWidth={2} aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.75} aria-hidden="true" />
      )}
      <span>{copied ? t("footer.copied") : email}</span>
    </button>
  );
}

