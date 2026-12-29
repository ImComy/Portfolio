import React from "react";
import type { Metadata } from "next";
import { profile } from "@/data/profile";
import { PartnershipsView } from "@/features/partnerships/PartnershipsView";

export const metadata: Metadata = {
  title: "Partnerships & Experience",
  description:
    "Production engineering, frontend architecture, and UI/UX design shipped with Modaresy and Mot7km.",
  alternates: {
    canonical: `${profile.siteUrl}/partnerships`,
  },
};

export default function PartnershipsPage(): React.ReactElement {
  return <PartnershipsView />;
}
