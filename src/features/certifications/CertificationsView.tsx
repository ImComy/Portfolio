"use client";

import React from "react";
import { certifications } from "@/data/certifications";
import { CertificationsGrid } from "@/features/certifications/CertificationsGrid";
import { useI18n } from "@/components/layout/LocaleProvider";

export function CertificationsView(): React.ReactElement {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-editorial px-5 pb-16 pt-24 sm:px-8 sm:pt-28 lg:px-10">
      <header className="mb-10 space-y-2.5">
        <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          {t("certifications.pageTitle")}
        </h1>
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
          {t("certifications.pageSubtitle")}
        </p>
      </header>

      <CertificationsGrid items={certifications} />
    </div>
  );
}
