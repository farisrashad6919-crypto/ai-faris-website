import { Link } from "@/i18n/navigation";
import { copy } from "@/content/locale-copy";
import type { ReviewItem } from "@/content/types";
import type { Locale } from "@/i18n/routing";

type ScoreStripProps = {
  locale: Locale;
  reviews: ReviewItem[];
};

export function ScoreStrip({ locale, reviews }: ScoreStripProps) {
  const t = (value: string) => copy(locale, value);

  return (
    <div>
      <p className="eyebrow">{t("Student IELTS results")}</p>
      <ul className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
        {reviews.map((review) => (
          <li className="border-l-2 border-primary/15 pl-2 sm:pl-3" key={review.id}>
            <Link className="group block" href="/reviews">
              <span className="block font-display text-base leading-tight text-primary sm:text-2xl group-hover:underline group-hover:decoration-primary/30 group-hover:underline-offset-4">
                {copy(locale, review.highlight)}
              </span>
              <span className="mt-1 block text-xs text-secondary">
                {[review.reviewer, review.country ? copy(locale, review.country) : undefined]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <ul className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-secondary">
        <li>
          <span className="font-semibold text-primary">4.9</span> {t("Preply rating")}
        </li>
        <li>
          <span className="font-semibold text-primary">3,463</span> {t("lessons taught")}
        </li>
        <li>{t("Top 5% of English tutors")}</li>
      </ul>
    </div>
  );
}
