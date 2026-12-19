import { ArrowRight } from "lucide-react";

import { diagnosticOpen } from "@/config/ielts";

import { PageHero } from "@/components/sections/page-hero";
import { SectionShell } from "@/components/sections/section-shell";
import { ButtonLink } from "@/components/ui/button-link";
import { getBookingHref } from "@/config/site";
import { copy } from "@/content/locale-copy";
import { placementCopy } from "@/features/placement-test/copy";
import { PlacementTestClient } from "@/features/placement-test/placement-test-client";
import { createPlacementStartResponse } from "@/features/placement-test/start";
import type { Locale } from "@/i18n/routing";

export function PlacementTestPage({
  autoStart = false,
  locale,
}: {
  autoStart?: boolean;
  locale: Locale;
}) {
  const t = (value: Parameters<typeof copy>[1]) => copy(locale, value);
  const initialStageResponse = autoStart ? createPlacementStartResponse() : undefined;
  const initialStartedAt = autoStart ? new Date().toISOString() : undefined;

  return (
    <>
      {locale === "en" ? (
        <section className="section-space pb-0 pt-8">
          <div className="container-shell">
            <div className="paper-panel rounded-lg p-5 md:p-6">
              <p className="eyebrow">{diagnosticOpen ? "Two different checks" : "What this page is"}</p>
              <h2 className="mt-2 text-2xl">What this page does, and what it does not</h2>
              <div className={diagnosticOpen ? "mt-4 grid gap-4 md:grid-cols-2" : "mt-4"}>
                <div>
                  <p className="font-semibold text-primary">This page: grammar accuracy</p>
                  <p className="muted-copy mt-1 text-sm leading-6">
                    A tense mastery test. It shows which tenses you control and which you do not. It is not a level test and it is not an IELTS score.
                  </p>
                  {diagnosticOpen ? null : (
                    <ButtonLink className="mt-3" href={getBookingHref(locale)} variant="secondary">
                      Book a lesson to find out where you stand
                      <ArrowRight className="size-4" />
                    </ButtonLink>
                  )}
                </div>
                {diagnosticOpen ? (
                  <div>
                    <p className="font-semibold text-primary">The IELTS check: readiness for the test</p>
                    <p className="muted-copy mt-1 text-sm leading-6">
                      Reading and listening questions in the IELTS style, marked as raw marks with the question types you missed and what to practise next. No band, because a short quiz cannot give you one honestly.
                    </p>
                    <ButtonLink className="mt-3" href="/ielts-diagnostic" variant="secondary">
                      Take the IELTS check
                      <ArrowRight className="size-4" />
                    </ButtonLink>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <PageHero
        actions={
          <>
            <ButtonLink href="/placement-test?start=1#placement-test">
              {t(placementCopy.start)}
            </ButtonLink>
            <ButtonLink href={getBookingHref(locale)} variant="secondary">
              {t(placementCopy.bookDiagnostic)}
            </ButtonLink>
          </>
        }
        aside={
          <div className="space-y-4">
            <h2 className="text-2xl">{t(placementCopy.measurements.title)}</h2>
            <ul className="grid gap-3 text-sm leading-6 text-secondary">
              <li>{t(placementCopy.measurements.present)}</li>
              <li>{t(placementCopy.measurements.past)}</li>
              <li>{t(placementCopy.measurements.perfect)}</li>
              <li>{t(placementCopy.measurements.future)}</li>
            </ul>
          </div>
        }
        description={t(placementCopy.descriptionCurrent)}
        eyebrow={t(placementCopy.eyebrow)}
        title={t(placementCopy.title)}
      />

      <SectionShell
        className="section-space-sm bg-surface-container-low/65"
        description={t(placementCopy.diagnosticSection.description)}
        eyebrow={t(placementCopy.diagnosticSection.eyebrow)}
        id="placement-test"
        title={t(placementCopy.diagnosticSection.title)}
      >
        <PlacementTestClient
          initialStageResponse={initialStageResponse}
          initialStartedAt={initialStartedAt}
          locale={locale}
        />
      </SectionShell>
    </>
  );
}
