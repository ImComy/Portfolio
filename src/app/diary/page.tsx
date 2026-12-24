import React from "react";
import type { Metadata } from "next";
import { profile } from "@/data/profile";
import { DiaryView } from "@/features/diary/DiaryView";

export const metadata: Metadata = {
  title: "Diary & Journey",
  description: `The story and engineering timeline of ${profile.shortName}.`,
  alternates: {
    canonical: `${profile.siteUrl}/diary`,
  },
};

export default function DiaryPage(): React.ReactElement {
  return <DiaryView />;
}

