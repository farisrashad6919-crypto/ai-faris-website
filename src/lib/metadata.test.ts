import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import { locales } from "@/i18n/routing";
import { getLanguageAlternates, getPageMetadata } from "@/lib/metadata";

describe("metadata helpers", () => {
  it("generates hreflang alternates for all locales", () => {
    const alternates = getLanguageAlternates("/programs");

    for (const locale of locales) {
      expect(alternates[locale]).toBe(
        `https://farisrashad.com/${locale}/programs`,
      );
    }

    expect(alternates["x-default"]).toBe(
      "https://farisrashad.com/en/programs",
    );
  });

  it("returns route-aware metadata for a static page", async () => {
    const metadata = await getPageMetadata("ar", "contact");

    expect(metadata.title).toContain("تواصل");
    expect(metadata.title).not.toContain("Contact");
    expect(metadata.alternates?.languages?.ar).toBe(
      "https://farisrashad.com/ar/contact",
    );
    expect(metadata.openGraph?.locale).toBe("ar");
  });

  it("serves a title and description for the tense quiz in each locale", async () => {
    const entries = await Promise.all(locales.map((locale) => getPageMetadata(locale, "placementTest")));
    expect(new Set(entries.map(({ title }) => title)).size).toBe(locales.length);
    expect(new Set(entries.map(({ description }) => description)).size).toBe(locales.length);
    expect((await getPageMetadata("ar", "placementTest")).title).toContain("الأزمنة");
    expect((await getPageMetadata("en", "placementTest")).title).toBe("English Tense Mastery Test | Faris Rashad");
  });

  it("keeps the tense quiz in the sitemap and leaves out the form receipt for every locale", () => {
    const urls = new Set(sitemap().map(({ url }) => url));
    for (const locale of locales) {
      expect(urls.has(`https://farisrashad.com/${locale}/placement-test`)).toBe(true);
      expect(urls.has(`https://farisrashad.com/${locale}/thank-you`)).toBe(false);
    }
  });

  it("uses per-track Open Graph images", async () => {
    const metadata = await getPageMetadata("en", "ielts");
    const images = metadata.openGraph?.images;

    expect(JSON.stringify(images)).toContain("og-ielts-test-prep-v2.jpg");
  });
});
