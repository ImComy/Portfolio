import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  certifications,
  getCertificationById,
} from "@/data/certifications";
import { profile } from "@/data/profile";
import { CertificationDetailView } from "@/features/certifications/CertificationDetailView";

interface CertificationPageProps {
  params: { slug: string };
}

export function generateStaticParams(): { slug: string }[] {
  return certifications.map((c) => ({ slug: c.id }));
}

export function generateMetadata({
  params,
}: CertificationPageProps): Metadata {
  const cert = getCertificationById(params.slug);
  if (!cert) {
    return { title: "Certification not found" };
  }

  return {
    title: `${cert.title} · ${cert.issuer}`,
    description: cert.story,
    alternates: {
      canonical: `${profile.siteUrl}/certifications/${cert.id}`,
    },
    openGraph: {
      title: `${cert.title} · ${profile.shortName}`,
      description: cert.story,
      url: `${profile.siteUrl}/certifications/${cert.id}`,
      type: "article",
    },
  };
}

export default function CertificationDetailPage({
  params,
}: CertificationPageProps): React.ReactElement {
  const cert = getCertificationById(params.slug);

  if (!cert) {
    notFound();
  }

  return <CertificationDetailView certification={cert} />;
}
