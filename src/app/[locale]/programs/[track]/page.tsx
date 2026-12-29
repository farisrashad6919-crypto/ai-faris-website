import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { setRequestLocale } from "next-intl/server";

import { TrackLandingPage } from "@/components/pages/track-landing-page";
import {
  englishIeltsJourney,
  englishIeltsSeoDescription,
  withEnglishIeltsPreparation,
} from "@/content/ielts-preparation-en";
import { getTrackBySlug, tracks } from "@/content/tracks";
import { englishTrackCopy, withEnglishCopy } from "@/lib/english-metadata";
import { resolveLocale } from "@/lib/locale";
import { getPageMetadata } from "@/lib/metadata";

type PageProps = {
  params: Promise<{ locale: string; track: string }>;
};

export function generateStaticParams() {
  return tracks.map((track) => ({ track: track.slug }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { track: trackSlug } = await params;
  const locale = await resolveLocale(params);
  const track = getTrackBySlug(trackSlug);

  if (!track) {
    return {};
  }

  const metadata = await getPageMetadata(locale, track.id);
  const englishCopy =
    locale === "en" && track.id === "ielts" ? englishTrackCopy.ielts : undefined;

  return englishCopy
    ? withEnglishCopy(metadata, {
        title: englishCopy.title,
        description: englishIeltsSeoDescription,
      })
    : metadata;
}

export default async function TrackRoute({ params }: PageProps) {
  const { track: trackSlug } = await params;
  const locale = await resolveLocale(params);
  const track = getTrackBySlug(trackSlug);

  if (!track) {
    notFound();
  }

  setRequestLocale(locale);

  const content =
    locale === "en" && track.id === "ielts"
      ? {
          ...track,
          ...englishIeltsJourney,
          title: { ...track.title, en: englishTrackCopy.ielts.h1 },
          future: withEnglishIeltsPreparation(track.future),
        }
      : track;

  return <TrackLandingPage locale={locale} track={content} />;
}
