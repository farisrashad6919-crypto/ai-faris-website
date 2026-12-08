import { ArrowRight } from "lucide-react";

import { Link } from "@/i18n/navigation";
import { copy } from "@/content/locale-copy";
import type { ReviewItem } from "@/content/types";
import type { Locale } from "@/i18n/routing";

type ScoreStripProps = {
  locale: Locale;
  reviews: ReviewItem[];
  bookingHref: string;
};

export function ScoreStrip({ locale, reviews, bookingHref }: ScoreStripProps) {
  const t = (value: string) => copy(locale, value);

  return (
    <div className="paper-panel rounded-lg border border-primary/8 p-4 shadow-sm">
      <p className="eyebrow">{t("Student IELTS results")}</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {reviews.map((review) => (
          <li key={review.id}>
            <Link
              className="score-strip-item flex h-full flex-col rounded-md bg-surface-container-low/70 px-3 py-2 transition-colors hover:bg-surface-container-low"
              href="/reviews"
            >
              <span className="text-base font-semibold text-primary">
                {copy(locale, review.highlight)}
              </span>
              <span className="mt-0.5 text-xs text-secondary">
                {[review.reviewer, review.country ? copy(locale, review.country) : undefined]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-3 space-y-1.5">
        <p className="text-sm">
          <Link
            className="inline-flex items-center gap-2 font-medium text-primary underline decoration-primary/30 underline-offset-4 hover:decoration-primary"
            href={bookingHref}
          >
            {t("Trial lesson on Preply")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </p>
        <ul className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-secondary">
          <li>
            <span className="font-semibold text-primary">4.9</span> {t("Preply rating")}
          </li>
          <li>
            <span className="font-semibold text-primary">3,463</span> {t("lessons taught")}
          </li>
          <li>{t("Top 5% of English tutors")}</li>
        </ul>
      </div>
    </div>
  );
}
