import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPartnershipBySlug, profile } from "@/data/profile";
import { PartnershipDetailView } from "@/features/partnerships/PartnershipDetailView";

interface PartnershipPageProps {
  params: { slug: string };
}

export function generateStaticParams(): { slug: string }[] {
  return profile.experience.map((entry) => ({ slug: entry.slug }));
}

export function generateMetadata({ params }: PartnershipPageProps): Metadata {
  const partnership = getPartnershipBySlug(params.slug);
  if (!partnership) {
    return { title: "Partnership not found" };
  }

  return {
    title: `${partnership.company} — ${partnership.role}`,
    description: partnership.summary,
    alternates: {
      canonical: `${profile.siteUrl}/partnerships/${partnership.slug}`,
    },
    openGraph: {
      title: `${partnership.company} · ${profile.shortName}`,
      description: partnership.summary,
      url: `${profile.siteUrl}/partnerships/${partnership.slug}`,
      type: "article",
    },
  };
}

export default function PartnershipDetailPage({
  params,
}: PartnershipPageProps): React.ReactElement {
  const partnership = getPartnershipBySlug(params.slug);

  if (!partnership) {
    notFound();
  }

  return <PartnershipDetailView partnership={partnership} />;
}
