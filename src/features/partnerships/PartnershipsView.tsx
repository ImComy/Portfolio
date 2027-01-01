"use client";

import React, { useState } from "react";
import { PartnershipsSection } from "@/components/home/PartnershipsSection";
import { SortToggle, type SortMode } from "@/components/ui/SortToggle";
import { useI18n } from "@/components/layout/LocaleProvider";

export function PartnershipsView(): React.ReactElement {
  const { t } = useI18n();
  const [sort, setSort] = useState<SortMode>("top");

  return (
    <div className="mx-auto max-w-editorial px-5 pb-16 pt-24 sm:px-8 sm:pt-28 lg:px-10">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2.5">
          <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
            {t("partnerships.pageTitle")}
          </h1>
          <p className="max-w-prose text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t("partnerships.pageSubtitle")}
          </p>
        </div>

        <SortToggle value={sort} onChange={setSort} layoutId="partnerships-sort-pill" />
      </header>

      <PartnershipsSection showHeading={false} sort={sort} />
    </div>
  );
}
