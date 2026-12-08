"use client";

import { useTranslations } from "next-intl";

import { getBookingHref } from "@/config/site";
import { usePathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";

const hiddenPrefixes = ["/placement-test", "/thank-you"];

export function StickyBookingBar({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const t = useTranslations("Navigation");

  if (hiddenPrefixes.some((prefix) => pathname.startsWith(prefix))) {
    return null;
  }

  return (
    <div className="sticky-booking-bar">
      <a
        className="button-primary w-full justify-center"
        href={getBookingHref(locale)}
      >
        {t("bookSession")}
      </a>
    </div>
  );
}
