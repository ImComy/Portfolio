"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/components/layout/LocaleProvider";

export default function NotFound(): React.ReactElement {
  const { t } = useI18n();

  return (
    <section className="mx-auto flex min-h-[65vh] max-w-editorial flex-col items-start justify-center px-5 pt-24 sm:px-6">
      <p className="font-mono text-xs text-muted-foreground">404</p>
      <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
        {t("notFound.title")}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        {t("notFound.body")}
      </p>
      <div className="mt-6 flex items-center gap-4 text-sm">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline"
        >
          <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
          <span>{t("notFound.backHome")}</span>
        </Link>
        <Link href="/projects" className="text-muted-foreground transition-colors hover:text-foreground">
          {t("notFound.projects")}
        </Link>
      </div>
    </section>
  );
}
