import Image from "next/image";

import type { Locale } from "@/i18n/routing";
import type { ProofMediaItem } from "@/content/types";
import { copy } from "@/content/locale-copy";

export function ProofMediaGrid({
  items,
  locale,
}: {
  items: ProofMediaItem[];
  locale: Locale;
}) {
  const sizes =
    items.length === 3 ? "(max-width: 1024px) 100vw, 33vw" : "(max-width: 1024px) 100vw, 50vw";

  return (
    <div className={items.length === 3 ? "grid gap-5 lg:grid-cols-3" : "grid gap-5 lg:grid-cols-2"}>
      {items.map((item) => (
        <figure className="paper-panel overflow-hidden rounded-lg" key={item.id}>
          <div className="relative aspect-[16/9] bg-surface-container-low">
            <Image
              alt={copy(locale, item.alt)}
              className="object-cover"
              fill
              sizes={sizes}
              src={item.src}
            />
          </div>
          <figcaption className="p-5">
            <p className="font-display text-xl text-primary">{copy(locale, item.caption)}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
