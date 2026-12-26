import type { Metadata } from "next";

/*
 * English metadata for the pages the reshape changed, kept out of the shared
 * route table so the other seven locales keep exactly the text they have today.
 */
type EnglishCopy = { title: string; description: string };

export const englishMetadata: Record<"programs" | "resources", EnglishCopy> = {
  programs: {
    title: "IELTS Preparation with Faris Rashad",
    description:
      "One IELTS programme, Academic and General Training: find your level, plan to your date, practise what costs you marks, and get your writing marked against the four criteria.",
  },
  resources: {
    title: "Free IELTS Practice: Reading, Listening and Writing",
    description:
      "Free IELTS practice: a reading and listening check, a grammar test, a pronunciation course, and what to do in each skill that costs you marks.",
  },
};

/** Swap the English title and description, including the social cards. */
export function withEnglishCopy(metadata: Metadata, copy: EnglishCopy): Metadata {
  return {
    ...metadata,
    title: copy.title,
    description: copy.description,
    openGraph: metadata.openGraph
      ? { ...metadata.openGraph, title: copy.title, description: copy.description }
      : metadata.openGraph,
    twitter: metadata.twitter
      ? { ...metadata.twitter, title: copy.title, description: copy.description }
      : metadata.twitter,
  };
}

/*
 * The IELTS programme subpage kept its pre-reshape track name in the English
 * title, share title and heading. English only: the other seven locales keep
 * exactly the metadata and heading they have today.
 */
export const englishTrackCopy: Record<"ielts", { title: string; h1: string }> = {
  ielts: {
    title: "IELTS Preparation with Faris Rashad | Speaking, Writing, Band Strategy",
    h1: "IELTS Preparation",
  },
};

/** Swap only the English title, including the social cards. */
export function withEnglishTitle(metadata: Metadata, title: string): Metadata {
  return {
    ...metadata,
    title,
    openGraph: metadata.openGraph
      ? { ...metadata.openGraph, title }
      : metadata.openGraph,
    twitter: metadata.twitter ? { ...metadata.twitter, title } : metadata.twitter,
  };
}
