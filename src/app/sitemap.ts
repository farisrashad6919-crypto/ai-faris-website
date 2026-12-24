import type { MetadataRoute } from "next";

import { siteRoutes } from "@/content/routes";
import { siteConfig } from "@/config/site";
import { locales } from "@/i18n/routing";

// English-only pages that are not part of the localized route table yet.
const englishOnlyPaths = ["/ielts-plan", "/ielts-marking"];

export default function sitemap(): MetadataRoute.Sitemap {
  const englishOnly = englishOnlyPaths.map((path) => ({
    url: new URL(`/en${path}`, siteConfig.siteUrl).toString(),
    alternates: {
      languages: { en: new URL(`/en${path}`, siteConfig.siteUrl).toString() },
    },
  }));

  return [
    ...englishOnly,
    ...siteRoutes
      .filter((route) => route.key !== "thankYou")
      .flatMap((route) =>
        locales.map((locale) => ({
          url: new URL(
            `/${locale}${route.path === "/" ? "" : route.path}`,
            siteConfig.siteUrl,
          ).toString(),
          alternates: {
            languages: Object.fromEntries(
              locales.map((item) => [
                item,
                new URL(
                  `/${item}${route.path === "/" ? "" : route.path}`,
                  siteConfig.siteUrl,
                ).toString(),
              ]),
            ),
          },
        })),
      ),
  ];
}
