import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { setRequestLocale } from "next-intl/server";

import { MarkingPage } from "@/components/pages/marking-page";
import { siteConfig } from "@/config/site";
import { resolveLocale } from "@/lib/locale";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: "IELTS writing marked on the four criteria",
  description:
    "IELTS writing marked the way the exam marks it: four criteria, a band and a reason for each, and a band history that shows which criterion is holding you back.",
  alternates: { canonical: "/en/ielts-marking" },
};

export default async function MarkingRoute({ params }: PageProps) {
  const locale = await resolveLocale(params);
  if (locale !== "en") notFound();
  setRequestLocale(locale);

  return <MarkingPage locale={locale} />;
}
