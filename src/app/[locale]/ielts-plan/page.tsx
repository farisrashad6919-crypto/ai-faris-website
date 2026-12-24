import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { setRequestLocale } from "next-intl/server";

import { PlanPage } from "@/components/pages/plan-page";
import { siteConfig } from "@/config/site";
import { resolveLocale } from "@/lib/locale";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: "IELTS plan: your target band, exam date and weeks",
  description:
    "Turn your target band and exam date into a shape for your weeks. A plan sketch that runs in your browser, plus the three things that turn it into a real plan.",
  alternates: { canonical: "/en/ielts-plan" },
};

export default async function PlanRoute({ params }: PageProps) {
  const locale = await resolveLocale(params);
  if (locale !== "en") notFound();
  setRequestLocale(locale);

  return <PlanPage locale={locale} />;
}
