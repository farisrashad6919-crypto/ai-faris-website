import type { Metadata } from "next";

import { setRequestLocale } from "next-intl/server";

import { ResourcesIelts } from "@/components/pages/resources-ielts";
import { ResourcesPage } from "@/components/pages/resources-page";
import { resolveLocale } from "@/lib/locale";
import { englishMetadata, withEnglishCopy } from "@/lib/english-metadata";
import { getPageMetadata } from "@/lib/metadata";

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const metadata = await getPageMetadata(locale, "resources");
  return locale === "en" ? withEnglishCopy(metadata, englishMetadata.resources) : metadata;
}

export default async function ResourcesRoute({ params }: PageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  return locale === "en" ? <ResourcesIelts locale={locale} /> : <ResourcesPage locale={locale} />;
}
