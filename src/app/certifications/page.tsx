import React from "react";
import type { Metadata } from "next";
import { profile } from "@/data/profile";
import { CertificationsView } from "@/features/certifications/CertificationsView";

export const metadata: Metadata = {
  title: "Certifications & Courses",
  description:
    "Verified Mahara Tech (ITI) credentials and 165-hour frontend and UI/UX engineering tracks.",
  alternates: {
    canonical: `${profile.siteUrl}/certifications`,
  },
};

export default function CertificationsPage(): React.ReactElement {
  return <CertificationsView />;
}
