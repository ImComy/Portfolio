"use client";

import React from "react";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/data/profile";
import { CopyEmailButton } from "@/components/layout/CopyEmailButton";
import { Divider } from "@/components/ui/Divider";
import { useI18n } from "@/components/layout/LocaleProvider";

export function Footer(): React.ReactElement {
  const { t } = useI18n();

  return (
    <footer id="contact" className="relative z-10 mx-auto max-w-editorial px-5 pb-20 pt-12 sm:px-8 lg:px-10">
      <Divider className="mb-10" />

      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="space-y-2.5">
          <h2 className="text-sm font-medium text-foreground">{t("footer.heading")}</h2>
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            {t("footer.blurb", { location: profile.location })}
          </p>
          <div className="pt-1">
            <CopyEmailButton email={profile.email} />
          </div>
        </div>

        <nav
          aria-label={t("footer.contactLinksLabel")}
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground"
        >
          <a
            href={profile.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <span>{t("footer.github")}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
          </a>
          <a
            href={profile.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <span>{t("footer.linkedin")}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
          </a>
          <a
            href={profile.cvPath}
            download="Ahmed-El-Shazly-CV.pdf"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            <span>{t("footer.downloadCv")}</span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-60 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </nav>
      </div>

      <div className="mt-10 flex flex-col justify-between gap-2 border-t border-border pt-6 font-mono text-[11px] text-muted-foreground sm:flex-row sm:items-center">
        <span>
          © {new Date().getFullYear()} {profile.shortName}
        </span>
        <span>
          {profile.languages.map((lang) => `${lang.name} (${lang.level})`).join(" · ")}
        </span>
      </div>
    </footer>
  );
}
