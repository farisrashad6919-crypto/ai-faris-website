import Image from "next/image";

import type { Locale } from "@/i18n/routing";
import type { ReviewItem } from "@/content/types";
import { copy } from "@/content/locale-copy";

type ReviewProofGridProps = {
  reviews: ReviewItem[];
  locale: Locale;
};

export function ReviewProofGrid({ reviews, locale }: ReviewProofGridProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {reviews.map((review) => (
        <article className="paper-panel flex flex-col rounded-lg p-4 sm:p-5" key={review.id}>
          <div className="flex items-start gap-3">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-md bg-surface-container-low">
              <Image
                alt={`${copy(locale, "Review from")} ${review.reviewer}`}
                className="object-cover object-top"
                fill
                sizes="96px"
                src={review.screenshot}
              />
            </div>
            <div className="min-w-0">
              <p className="inline-block max-w-full rounded-sm bg-surface-container-low px-2 py-1 text-[0.68rem] font-bold uppercase leading-tight tracking-[0.12em] text-on-tertiary-container">
                {copy(locale, review.highlight)}
              </p>
              <h3 className="mt-2 truncate text-lg leading-tight">{review.reviewer}</h3>
              <p className="mt-1 text-xs text-secondary">
                {[review.country ? copy(locale, review.country) : undefined, copy(locale, review.date)]
                  .filter(Boolean)
                  .join(" / ")}
              </p>
            </div>
          </div>
          <p className="muted-copy mt-4 text-base leading-7">
            {copy(locale, review.localizedExcerpt)}
          </p>
        </article>
      ))}
    </div>
  );
}
