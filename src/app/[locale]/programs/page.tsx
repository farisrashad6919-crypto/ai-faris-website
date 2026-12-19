import type { Metadata } from "next";

import { setRequestLocale } from "next-intl/server";

import { ProgramsIelts } from "@/components/pages/programs-ielts";
import { ProgramsPage } from "@/components/pages/programs-page";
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
  const metadata = await getPageMetadata(locale, "programs");
  return locale === "en" ? withEnglishCopy(metadata, englishMetadata.programs) : metadata;
}

export default async function ProgramsRoute({ params }: PageProps) {
  const locale = await resolveLocale(params);
  setRequestLocale(locale);

  return locale === "en" ? <ProgramsIelts locale={locale} /> : <ProgramsPage locale={locale} />;
}
