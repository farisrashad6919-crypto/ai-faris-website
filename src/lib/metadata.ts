import type { Metadata } from "next";

import { siteConfig } from "@/config/site";
import { copy } from "@/content/locale-copy";
import { getRouteByKey, localizeRoute } from "@/content/routes";
import { getTrackById } from "@/content/tracks";
import type { RouteKey, TrackId } from "@/content/types";
import { locales, type Locale } from "@/i18n/routing";

const tenseQuizMetadata: Record<Exclude<Locale, "en">, { title: string; description: string }> = {
  ar: {
    title: "اختبار إتقان الأزمنة الإنجليزية | فارس رشاد",
    description: "اختبر مدى دقة استخدامك للأزمنة الإنجليزية في مواقف من الحياة اليومية.",
  },
  tr: {
    title: "İngilizce Zamanlar Testi | Faris Rashad",
    description: "Bu testle günlük durumlarda İngilizce zamanları ne kadar doğru kullandığınızı kontrol edin.",
  },
  es: {
    title: "Prueba de tiempos verbales en inglés | Faris Rashad",
    description: "Comprueba con esta prueba si usas bien los tiempos verbales del inglés en situaciones reales.",
  },
  it: {
    title: "Test sui tempi verbali inglesi | Faris Rashad",
    description: "Verifica con questo test quanto bene usi i tempi verbali inglesi in situazioni reali.",
  },
  de: {
    title: "Test zu englischen Zeitformen | Faris Rashad",
    description: "Teste, wie sicher du die englischen Zeitformen in Alltagssituationen verwendest.",
  },
  fr: {
    title: "Test sur les temps verbaux en anglais | Faris Rashad",
    description: "Vérifiez si vous utilisez les temps verbaux en anglais correctement dans des situations de la vie courante.",
  },
  uk: {
    title: "Тест на знання часів англійської мови | Фаріс Рашад",
    description: "Перевірте, наскільки правильно ви вживаєте часи англійської мови в повсякденних ситуаціях.",
  },
};

function isTrackKey(page: RouteKey): page is TrackId {
  return page === "ielts" || page === "business" || page === "general" || page === "teacher-training";
}

export function getLanguageAlternates(pathname: string): Record<Locale | "x-default", string> {
  return {
    ...Object.fromEntries(
      locales.map((locale) => [locale, localizeRoute(locale, pathname)]),
    ),
    "x-default": localizeRoute("en", pathname),
  } as Record<Locale | "x-default", string>;
}

export async function getPageMetadata(
  locale: Locale,
  page: RouteKey,
): Promise<Metadata> {
  const route = getRouteByKey(page);
  const track = isTrackKey(page) ? getTrackById(page) : undefined;
  const quiz = page === "placementTest" && locale !== "en" ? tenseQuizMetadata[locale] : undefined;
  const title = quiz?.title ?? copy(locale, track?.seo.title ?? route.title);
  const description = quiz?.description ?? copy(locale, track?.seo.description ?? route.description);
  const canonical = localizeRoute(locale, route.path);
  const image = route.ogImage ?? "/opengraph-image";

  return {
    metadataBase: new URL(siteConfig.siteUrl),
    title,
    description,
    keywords: route.keywords,
    alternates: {
      canonical,
      languages: getLanguageAlternates(route.path),
    },
    openGraph: {
      type: "website",
      siteName: siteConfig.brandName,
      title,
      description,
      locale,
      url: canonical,
      images: [
        {
          url: new URL(image, siteConfig.siteUrl).toString(),
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [new URL(image, siteConfig.siteUrl).toString()],
    },
  };
}
