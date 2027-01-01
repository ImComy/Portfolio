"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Divider } from "@/components/ui/Divider";
import { DiaryGallery, type DiaryPhoto } from "@/features/diary/DiaryGallery";
import { useI18n } from "@/components/layout/LocaleProvider";
import { profile } from "@/data/profile";

const ENTRY_KEYS = [
  "highSeas",
  "highSchool",
  "university",
  "modaresy",
  "now",
] as const;

type DiaryKey = (typeof ENTRY_KEYS)[number];

const ENTRY_GALLERIES: Partial<Record<DiaryKey, DiaryPhoto[]>> = {
  highSeas: [
    { src: "/diary/high-seas/1.jpg", alt: "Early childhood photo outdoors" },
    { src: "/diary/high-seas/2.jpg", alt: "School days with friends in Ismailia" },
    { src: "/diary/high-seas/3.jpg", alt: "Toddler photo at home" },
  ],
  highSchool: [
    { src: "/diary/high-school/1.jpg", alt: "High school days selfie" },
    { src: "/diary/high-school/2.jpg", alt: "High school elevator mirror photo" },
  ],
  university: [
    { src: "/diary/university/1.jpg", alt: "Suez Canal University campus view" },
    { src: "/diary/university/2.jpg", alt: "First-year university friends" },
    { src: "/diary/university/3.jpg", alt: "University physics lab" },
    { src: "/diary/university/4.jpg", alt: "Hanging out with friends on campus" },
    { src: "/diary/university/5.jpg", alt: "On campus in first year" },
    { src: "/diary/university/6.jpg", alt: "Holding Business English certificate with a friend" },
  ],
  modaresy: [
    { src: "/diary/modaresy/1.jpg", alt: "Holding the 3rd place 15,000 EGP Creativa Hub Ismailia cheque" },
    { src: "/diary/modaresy/2.jpg", alt: "Modaresy hackathon team" },
    { src: "/diary/modaresy/3.jpg", alt: "Outside Creativa Hub Ismailia" },
    { src: "/diary/modaresy/4.jpg", alt: "Creativa Egypt map wall in Ismailia" },
    { src: "/diary/modaresy/5.jpg", alt: "Creativa Hub Ismailia courtyard" },
    { src: "/diary/modaresy/6.jpg", alt: "During the hackathon seminar room session" },
    { src: "/diary/modaresy/7.jpg", alt: "Modaresy team and organizers with the 3rd place cheque" },
  ],
  now: [
    { src: "/diary/now/1.jpg", alt: "Fourth-year Computer Science friends on campus" },
  ],
};

export function DiaryView(): React.ReactElement {
  const { t } = useI18n();

  return (
    <article className="mx-auto max-w-editorial px-5 pb-16 pt-24 sm:px-8 sm:pt-28 lg:px-10">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
        <span>{t("diary.backHome")}</span>
      </Link>

      <header className="mt-8 space-y-3">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {t("diary.eyebrow")}
        </p>
        <h1 className="font-serif text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          {t("diary.title")}
        </h1>
        <p className="max-w-prose text-base leading-relaxed text-muted-foreground">
          {t("diary.subtitle")}
        </p>
      </header>

      <Divider className="my-10" />

      <ol className="space-y-0 border-s border-border ps-6 sm:ps-8">
        {ENTRY_KEYS.map((key) => (
          <li key={key} className="relative pb-9 last:pb-0">
            <span
              aria-hidden="true"
              className="absolute -start-[29px] top-1.5 h-2 w-2 rounded-full border border-border bg-accent sm:-start-[37px]"
            />
            <div className="space-y-1.5">
              <p className="font-mono text-xs tabular-nums text-muted-foreground">
                {t(`diary.entries.${key}.date`)}
              </p>
              <h2 className="font-serif text-lg font-medium tracking-tight text-foreground sm:text-xl">
                {t(`diary.entries.${key}.title`)}
              </h2>
              <div className="max-w-prose space-y-3 text-sm leading-[1.75] text-muted-foreground sm:text-[15px]">
                {t(`diary.entries.${key}.body`)
                  .split("\n\n")
                  .map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
              </div>
              {ENTRY_GALLERIES[key] && (
                <DiaryGallery photos={ENTRY_GALLERIES[key]!} />
              )}
            </div>
          </li>
        ))}
      </ol>

      <Divider className="my-12" />

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-sm text-muted-foreground">{t("diary.closing")}</p>
        <a
          href={profile.cvPath}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-ui bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-90"
        >
          <span>{t("diary.closingCta")}</span>
          <ArrowUpRight className="h-3.5 w-3.5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}

