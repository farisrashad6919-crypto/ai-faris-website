import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Globe2,
} from "lucide-react";

import { FutureExpansionGrid } from "@/components/sections/future-expansion-grid";
import { HomeJourney } from "@/components/pages/home-journey";
import { MarkingProof } from "@/components/sections/marking-proof";
import { ProofMediaGrid } from "@/components/sections/proof-media-grid";
import { ReviewProofGrid } from "@/components/sections/review-proof-grid";
import { ScoreStrip } from "@/components/sections/score-strip";
import { SectionShell } from "@/components/sections/section-shell";
import { ButtonLink } from "@/components/ui/button-link";
import { Reveal } from "@/components/ui/reveal";
import { StructuredData } from "@/components/ui/structured-data";
import { getBookingHref, siteConfig } from "@/config/site";
import { proofMedia, portraitAssets } from "@/content/media";
import { reviews } from "@/content/reviews";
import { resourceEntries } from "@/content/resources";
import { tracks } from "@/content/tracks";
import { copy } from "@/content/locale-copy";
import type { Locale } from "@/i18n/routing";
import { getPersonSchema, getProfessionalServiceSchema } from "@/lib/schema";

export function HomePage({ locale }: { locale: Locale }) {
  const faqItems: [string, string][] = [
    [
      "How much is a lesson?",
      "Lesson prices and packages are on my Preply profile, which is also where you book. Preply is the main booking destination.",
    ],
    [
      "What happens in the first lesson?",
      "I diagnose where you actually are: a speaking task and a writing sample. Then you get the band you would score today and the blockers costing you the most marks, and we build a practical preparation route from that.",
    ],
    [
      "How long does it take to go from 6.0 to 7.0?",
      "It depends on your starting point and how much you practise between lessons. The first lesson gives you a realistic estimate for your own gap. Nobody honest can promise a fixed number of weeks before they have seen you work.",
    ],
    [
      "What if I do not get the band I need?",
      "We read the score report together, find which part dropped, and plan the next sitting around it. Feedback that changes performance is the point of the training.",
    ],
    [
      "Do you work on speaking and writing?",
      "Yes. Speaking Part 1, 2 and 3 answer structure, Writing Task 1 and Task 2 organisation, and band-aware vocabulary and grammar correction are the core of the IELTS work.",
    ],
  ];

  const t = (value: string) => copy(locale, value);
  const featuredReviews = [
    reviews.find((review) => review.id === "review-ielts-03"),
    reviews.find((review) => review.id === "review-business-03"),
    reviews.find((review) => review.id === "review-general-01"),
  ].filter(Boolean) as typeof reviews;

  const primaryTrack = tracks.find((track) => track.id === "ielts");
  const secondaryTracks = tracks.filter((track) => track.id !== "ielts");

  const scoreStripReviews = [
    reviews.find((review) => review.id === "review-ielts-01"),
    reviews.find((review) => review.id === "review-ielts-02"),
    reviews.find((review) => review.id === "review-ielts-03"),
  ].filter(Boolean) as typeof reviews;

  const futureItems = resourceEntries.slice(0, 6).map((entry) => ({
    title: entry.title,
    description: entry.description,
    type: entry.type,
    href: entry.href,
  }));
  const credentialStrip: { label: string; value?: string; valueFirst?: boolean }[] = [
    { label: "IELTS Academic", value: "8.5" },
    { label: "Cambridge CELTA" },
    { label: "Cambridge Train the Trainer" },
    { label: "Bachelor’s Degree in English Literature and Education" },
    { label: "Teaching since", value: "2018" },
    { label: "Countries worldwide", value: "60+", valueFirst: true },
  ];

  return (
    <>
      <StructuredData
        data={[
          getPersonSchema(locale, "Faris Rashad English Trainer"),
          getProfessionalServiceSchema(
            locale,
            t("Premium English training for IELTS, Business English, and General English."),
          ),
        ]}
      />

      <section className="section-space hero-section pt-10">
        <div className="container-shell grid gap-10 lg:grid-cols-[minmax(0,1.45fr)_minmax(16rem,0.83fr)] lg:items-center">
          <Reveal className="hero-copy space-y-7">
            <h1 className="hero-title max-w-4xl text-3xl leading-[1.1] sm:text-4xl md:text-[3.05rem]">
              {t("Get the IELTS band you need, from a teacher who marks your speaking and writing line by line.")}
            </h1>
            <p className="muted-copy max-w-2xl text-lg leading-8">
              {t("Speaking and writing marked line by line, with feedback aimed at the parts that cost you band points.")}
            </p>
            <div className="hero-actions flex flex-wrap gap-4">
              <ButtonLink href={getBookingHref(locale)}>
                {t("Book a trial lesson")}
              </ButtonLink>
              <ButtonLink href="/programs/ielts-test-prep" variant="secondary">
                {t("See the IELTS programme")}
                <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
            <ScoreStrip locale={locale} reviews={scoreStripReviews} />
            <ul className="paper-panel motion-card flex flex-wrap items-center gap-x-6 gap-y-2 rounded-md px-4 py-3 text-sm">
              {credentialStrip.map(({ value, label, valueFirst }) => (
                <li className="flex items-baseline gap-2" key={label}>
                  {value && valueFirst ? (
                    <span className="text-base font-semibold text-primary">{value}</span>
                  ) : null}
                  <span className="text-secondary">{t(label)}</span>
                  {value && !valueFirst ? (
                    <span className="text-base font-semibold text-primary">{value}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="space-y-4" delay={0.08}>
            <div className="paper-panel motion-card hero-portrait-card overflow-hidden rounded-lg p-4">
              <div className="hero-image-frame relative aspect-[16/10] overflow-hidden rounded-md bg-surface-container-low">
                <Image
                  alt={siteConfig.brandName}
                  className="object-cover"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 45vw"
                  src={portraitAssets.hero}
                  style={{ objectPosition: "76% center" }}
                />
                <span aria-hidden="true" className="hero-scanline" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {locale === "en" ? (
        <HomeJourney locale={locale} />
      ) : (
        <SectionShell title={t("Three focused ways to work together")}>
          <div className="grid gap-5 lg:grid-cols-3 lg:items-start">
            {primaryTrack ? (
              <Reveal className="paper-panel motion-card track-card flex h-full flex-col rounded-md p-6 lg:col-span-2 lg:p-8">
                <p className="eyebrow eyebrow-card eyebrow-card--wide">{copy(locale, primaryTrack.eyebrow)}</p>
                <h2 className="mt-3 text-3xl">{copy(locale, primaryTrack.shortTitle)}</h2>
                <p className="muted-copy mt-3 max-w-2xl text-base leading-7">
                  {copy(locale, primaryTrack.description)}
                </p>
                <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                  {primaryTrack.curriculum.slice(0, 4).map((item) => (
                    <li className="flex items-start gap-2 text-sm leading-6 text-primary" key={item}>
                      <CheckCircle2 aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-tertiary" />
                      {copy(locale, item)}
                    </li>
                  ))}
                </ul>
                <ButtonLink className="mt-6 self-start lg:mt-auto" href={`/programs/${primaryTrack.slug}`} variant="tertiary">
                  {t("View track")}
                  <ArrowRight className="size-4" />
                </ButtonLink>
              </Reveal>
            ) : null}
            <div className="grid gap-5">
              {secondaryTracks.map((track, index) => (
                <Reveal className="paper-panel motion-card track-card rounded-md p-6" delay={(index + 1) * 0.04} key={track.id}>
                  <p className="eyebrow eyebrow-card">{copy(locale, track.eyebrow)}</p>
                  <h2 className="mt-2 text-xl">{copy(locale, track.shortTitle)}</h2>
                  <p className="muted-copy mt-2 text-sm leading-6">
                    {copy(locale, track.description)}
                  </p>
                  <ButtonLink className="mt-4" href={`/programs/${track.slug}`} variant="tertiary">
                    {t("View track")}
                    <ArrowRight className="size-4" />
                  </ButtonLink>
                </Reveal>
              ))}
            </div>
          </div>
        </SectionShell>
      )}

      <MarkingProof locale={locale} />

      <SectionShell
        description={t("Three problems come up again and again in IELTS lessons. Naming them is the first step to fixing them.")}
        title={t("What IELTS candidates get stuck on")}
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Reveal className="paper-panel motion-card rounded-md p-6" delay={0}>
            <h3 className="text-xl">{t("In IELTS lessons")}</h3>
            <ul className="mt-4 space-y-3">
              {[
                "Low speaking confidence",
                "Weak writing structure",
                "Fear of the test",
              ].map((item) => (
                <li className="muted-copy text-sm leading-6" key={item}>
                  {t(item)}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal className="paper-panel motion-card rounded-md p-6" delay={0.06}>
            <h3 className="text-xl">{t("Who this is not for")}</h3>
            <ul className="mt-4 space-y-3">
              {[
                "Learners who want shortcuts instead of practice",
                "Candidates who do not want feedback on mistakes",
                "People looking for a guaranteed score without consistent work",
              ].map((item) => (
                <li className="muted-copy text-sm leading-6" key={item}>
                  {t(item)}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
        <div className="mt-8">
          <ButtonLink href="/programs/ielts-test-prep" variant="secondary">
            {t("See the IELTS programme")}
            <ArrowRight className="size-4" />
          </ButtonLink>
        </div>
      </SectionShell>

      <SectionShell
        description={t("The method is calm, structured, and practical: diagnose the blocker, practice the right task, correct clearly, and repeat until progress becomes visible.")}
        eyebrow={t("Teaching approach")}
        title={t("Structure, feedback, confidence, measurable progress")}
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            ["Clear path", "Lessons are tied to a goal, level, and next step."],
            ["Targeted correction", "Pronunciation, grammar, vocabulary, and structure are corrected with practical examples."],
            ["Real speaking", "Practice stays connected to the moments you actually need English for."],
            ["Follow-through", "You know what to work on after class instead of leaving with vague advice."],
          ].map(([title, description], index) => (
            <Reveal className="paper-panel motion-card approach-card rounded-md p-6" delay={index * 0.04} key={title}>
              <BadgeCheck className="size-6 text-on-tertiary-container" />
              <h3 className="mt-4 text-2xl">{t(title)}</h3>
              <p className="muted-copy mt-3 text-sm leading-6">{t(description)}</p>
            </Reveal>
          ))}
        </div>
      </SectionShell>

      <SectionShell
        className="bg-surface-container-low/65"
        description={t("Public feedback from learners I’ve worked with across different goals and backgrounds.")}
        eyebrow={t("Real Reviews")}
        title={t("Real words from real learners")}
      >
        <ReviewProofGrid locale={locale} reviews={featuredReviews} />
        <div className="mt-8">
          <ButtonLink href="/reviews" variant="secondary">
            {t("See all reviews")}
          </ButtonLink>
        </div>
      </SectionShell>

      <SectionShell
        description={t("A closer look at real lessons across IELTS, Business English, and General English.")}
        eyebrow={t("Class Proof")}
        title={t("Real class moments")}
      >
        <ProofMediaGrid items={proofMedia.slice(0, 4)} locale={locale} />
      </SectionShell>

      <SectionShell
        className="bg-surface-container-low/65"
        description={t("Explore practical resources, webinars, and learning tools connected to each training goal.")}
        eyebrow={t("Resources and webinars")}
        title={t("Learning support for every goal")}
      >
        <FutureExpansionGrid items={futureItems} locale={locale} />
        <div className="mt-8 flex flex-wrap gap-4">
          <ButtonLink href="/resources" variant="secondary">
            <BookOpen className="size-4" />
            {t("Browse resources")}
          </ButtonLink>
          <ButtonLink href="/webinars" variant="secondary">
            <CalendarDays className="size-4" />
            {t("View webinars")}
          </ButtonLink>
          <ButtonLink href="/placement-test" variant="secondary">
            {t("Take the Tense Mastery Test")}
          </ButtonLink>
        </div>
      </SectionShell>

      <SectionShell title={t("Common first questions")}>
        <div className="grid gap-4 md:grid-cols-2">
          {faqItems.map(([question, answer]) => (
            <div className="paper-panel rounded-md p-5" key={question}>
              <h3 className="font-semibold text-primary">{t(question)}</h3>
              <p className="muted-copy mt-3 text-sm leading-6">{t(answer)}</p>
            </div>
          ))}
        </div>
      </SectionShell>

      <section className="section-space pt-4">
        <div className="container-shell">
          <Reveal className="rounded-lg bg-primary px-6 py-10 text-surface-container-lowest shadow-glow md:px-10">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
              <div>
                <h2 className="max-w-3xl font-display text-4xl text-surface-container-lowest md:text-5xl">
                  {t("Start with the English path that actually fits.")}
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-7 text-surface-container-lowest/78">
                  {t(locale === "en" ? "Book now on Preply, or tell me where you are stuck and we will start there." : "Book now on Preply or choose a track page and register your interest in upcoming resources and training.")}
                </p>
              </div>
              <div className="flex flex-wrap gap-4">
                <ButtonLink href={getBookingHref(locale)}>{t("Book on Preply")}</ButtonLink>
                <ButtonLink className="text-surface-container-lowest" href="/programs" variant="tertiary">
                  <Globe2 className="size-4" />
                  {t("Explore programs")}
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
