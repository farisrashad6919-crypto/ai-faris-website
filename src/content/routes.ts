import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/routing";

import { coursePath } from "./phonetics-course";
import { tracks } from "./tracks";
import type { RouteKey } from "./types";

export type SiteRoute = {
  key: RouteKey;
  path: string;
  nav?: boolean;
  footer?: boolean;
  title: string;
  description: string;
  keywords: string[];
  ogImage?: string;
};

export const staticRoutes: SiteRoute[] = [
  {
    key: "home",
    path: "/",
    nav: true,
    footer: true,
    title: "IELTS and English Lessons with Faris Rashad | CELTA",
    description:
      "IELTS and English lessons with Faris Rashad, CELTA-qualified and IELTS Academic 8.5. Book a trial lesson on Preply or see the IELTS programme.",
    keywords: ["Faris Rashad", "English trainer", "IELTS", "Business English"],
  },
  {
    key: "about",
    path: "/about",
    nav: true,
    footer: true,
    title: "About Faris Rashad | CELTA-Qualified English Trainer",
    description:
      "Faris Rashad's training and method: CELTA, IELTS Academic 8.5, a degree in English literature and education, and lessons built on clear feedback.",
    keywords: ["about Faris Rashad", "English teacher trainer", "English coach"],
  },
  {
    key: "programs",
    path: "/programs",
    nav: true,
    footer: true,
    title: "Programs | IELTS, Business English and General English",
    description:
      "Compare three English training paths: IELTS preparation, Business English, and General English, with who each one fits and the next step.",
    keywords: ["English programs", "IELTS prep", "Business English", "General English"],
  },
  {
    key: "reviews",
    path: "/reviews",
    nav: true,
    footer: true,
    title: "Reviews and Results | Faris Rashad English Trainer",
    description:
      "Real learner feedback from IELTS, Business English, and General English goals.",
    keywords: ["English tutor reviews", "IELTS reviews", "Business English reviews"],
  },
  {
    key: "resources",
    path: "/resources",
    nav: true,
    footer: true,
    title: "Free English Resources | Tests, Quizzes and Videos",
    description:
      "Free English practice: a tense test, quizzes, videos, articles, pronunciation tools, and webinar replays, sorted by goal.",
    keywords: ["English resources", "IELTS quizzes", "placement tests", "English videos"],
  },
  {
    key: "phoneticsCourse",
    path: coursePath,
    footer: true,
    title: "Free American English Phonetics Course | Faris Rashad",
    description:
      "Study American English phonetics for free with a complete self-study course covering IPA, consonants, vowels, syllables, stress, rhythm, intonation, connected speech, silent letters, -s endings, and -ed endings.",
    keywords: [
      "free English phonetics course",
      "American English phonetics course",
      "ESL pronunciation course",
      "American English pronunciation for ESL learners",
      "IPA sounds English",
      "English consonant sounds",
      "English vowel sounds",
      "English pronunciation self-study",
      "free pronunciation course",
    ],
    ogImage: "/images/video-thumb-pronunciation-01.jpg",
  },
  {
    key: "placementTest",
    path: "/placement-test",
    footer: true,
    title: "English Tense Mastery Test | Faris Rashad",
    description:
      "Take a focused English tense diagnostic that checks how accurately you use English tenses in real situations.",
    keywords: [
      "English tense test",
      "English grammar tense test",
      "English tense diagnostic",
      "English tenses level check",
    ],
  },
  {
    key: "webinars",
    path: "/webinars",
    nav: true,
    footer: true,
    title: "English Webinars | Faris Rashad",
    description:
      "Free live webinars on IELTS, Business English, and General English.",
    keywords: ["English webinar", "IELTS webinar", "Business English webinar"],
  },
  {
    key: "faq",
    path: "/faq",
    footer: true,
    title: "FAQ | English Training with Faris Rashad",
    description:
      "Answers about booking on Preply, contact options, IELTS, Business English, General English, and resources.",
    keywords: ["English training FAQ", "Preply booking", "Faris Rashad FAQ"],
  },
  {
    key: "contact",
    path: "/contact",
    nav: true,
    footer: true,
    title: "Contact Faris Rashad | Book a Trial Lesson",
    description:
      "Send your goal and the best way to reach you, or book a trial lesson on Preply.",
    keywords: ["contact Faris Rashad", "book English trial", "Preply English trainer"],
  },
  {
    key: "thankYou",
    path: "/thank-you",
    title: "Thank You | Faris Rashad English Trainer",
    description:
      "Your inquiry has been received. Book on Preply, explore resources, or watch for webinar next steps.",
    keywords: ["English inquiry thank you", "Preply booking"],
  },
];

export const trackRoutes: SiteRoute[] = tracks.map((track) => ({
  key: track.id,
  path: `/programs/${track.slug}`,
  footer: true,
  title: track.seo.title.en,
  description: track.seo.description.en,
  keywords: track.seo.keywords,
  ogImage: track.ogImage,
}));

export const siteRoutes = [...staticRoutes, ...trackRoutes] as const;

export function getRouteByKey(key: RouteKey) {
  const route = siteRoutes.find((item) => item.key === key);

  if (!route) {
    throw new Error(`Unknown route key: ${key}`);
  }

  return route;
}

export function getRouteByPath(path: string) {
  return siteRoutes.find((item) => item.path === path);
}

export function localizeRoute(locale: Locale, path: string) {
  return new URL(`/${locale}${path === "/" ? "" : path}`, siteConfig.siteUrl).toString();
}
