"use client";

import React from "react";
import { useI18n } from "@/components/layout/LocaleProvider";
import { cn } from "@/lib/cn";

export interface LanguageToggleProps {
  className?: string;
}

export function LanguageToggle({ className }: LanguageToggleProps): React.ReactElement {
  const { locale, toggleLocale, t } = useI18n();

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={t("nav.switchLang")}
      title={t("nav.switchLang")}
      className={cn(
        "inline-flex h-9 items-center justify-center rounded-ui border px-2.5 font-mono text-[11px] font-medium uppercase transition-colors",
        className
      )}
    >
      {locale === "en" ? "AR" : "EN"}
    </button>
  );
}

