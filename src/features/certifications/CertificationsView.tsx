"use client";

import React, { useMemo, useState } from "react";
import { certifications } from "@/data/certifications";
import { CertificationsGrid } from "@/features/certifications/CertificationsGrid";
import {
  SortToggle,
  parseRecencyScore,
  type SortMode,
} from "@/components/ui/SortToggle";
import { useI18n } from "@/components/layout/LocaleProvider";

export function CertificationsView(): React.ReactElement {
  const { t } = useI18n();
  const [sort, setSort] = useState<SortMode>("top");

  const sortedItems = useMemo(() => {
    if (sort === "top") return certifications;
    return [...certifications].sort(
      (a, b) => parseRecencyScore(b.date) - parseRecencyScore(a.date)
    );
  }, [sort]);

  return (
    <div className="mx-auto max-w-editorial px-5 pb-16 pt-24 sm:px-8 sm:pt-28 lg:px-10">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2.5">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            {t("certifications.pageTitle")}
          </h1>
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t("certifications.pageSubtitle")}
          </p>
        </div>

        <SortToggle value={sort} onChange={setSort} layoutId="certs-sort-pill" />
      </header>

      <CertificationsGrid items={sortedItems} />
    </div>
  );
}
