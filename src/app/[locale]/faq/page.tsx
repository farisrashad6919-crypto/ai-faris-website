import type { Metadata } from "next";

import { setRequestLocale } from "next-intl/server";

import { FaqPage } from "@/components/pages/faq-page";
import { resolveLocale } from "@/lib/locale";
import { getPageMetadata } from "@/lib/metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const metadata = await getPageMetadata(locale, "faq");
  // English copy only: the other locales keep the description they already have.
  return locale === "en"
    ? { ...metadata, description: "Answers about booking, how marking works, and what the lessons are like." }
    : metadata;
}

export default async function FaqRoute({ params }: PageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  return <FaqPage locale={locale} />;
}
