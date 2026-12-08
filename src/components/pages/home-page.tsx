import Image from "next/image";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Globe2,
  GraduationCap,
} from "lucide-react";

import { FutureExpansionGrid } from "@/components/sections/future-expansion-grid";
import { ProofMediaGrid } from "@/components/sections/proof-media-grid";
import { ReviewProofGrid } from "@/components/sections/review-proof-grid";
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
    reviews.find((review) => review.id === "review-teacher-training-01"),
  ].filter(Boolean) as typeof reviews;

  const futureItems = resourceEntries.slice(0, 6).map((entry) => ({
    title: entry.title,
    description: entry.description,
    type: entry.type,
    href: entry.href,
  }));
  const qualifications = [
    {
      title: "Cambridge CELTA",
      description: "Certified Cambridge English teaching qualification.",
      Icon: BadgeCheck,
    },
    {
      title: "Cambridge Train the Trainer",
      description: "Professional teacher-development and training background.",
      Icon: BookOpen,
    },
    {
      title: "Bachelor’s Degree in English Literature and Education",
      description: "Strong academic foundation in English and teaching.",
      Icon: GraduationCap,
    },
    {
      title: "IELTS Academic",
      description: "Overall band score: 8.5 / 9 = C2 English Proficiency.",
      Icon: Globe2,
    },
  ];

  return (
    <>
      <StructuredData
        data={[
          getPersonSchema(locale, "Faris Rashad English Trainer"),
          getProfessionalServiceSchema(
            locale,
            t("Premium English training for IELTS, Business English, General English, and ESL teacher development."),
          ),
        ]}
      />

      <section className="section-space hero-section pt-10">
        <div className="container-shell grid gap-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(20rem,0.98fr)] lg:items-center">
          <Reveal className="hero-copy space-y-7">
            <p className="eyebrow">Faris Rashad English Trainer</p>
            <h1 className="hero-title max-w-4xl text-4xl leading-[1.08] sm:text-5xl md:text-7xl">
              {t("Structured English training for serious progress.")}
            </h1>
            <p className="muted-copy max-w-2xl text-lg leading-8">
              {t("Choose a clear path for IELTS, Business English, General English, or ESL teacher development, with real feedback, authentic proof, and Preply as the fastest booking route.")}
            </p>
            <div className="hero-actions flex flex-wrap gap-4">
              <ButtonLink href={getBookingHref(locale)}>
                {t("Book on Preply")}
              </ButtonLink>
              <ButtonLink href="/programs" variant="secondary">
                {t("Choose your path")}
                <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
            <div className="hero-path-rail" aria-label="Training paths">
              {tracks.map((track) => (
                <ButtonLink
                  className="hero-path-link"
                  href={`/programs/${track.slug}`}
                  key={track.id}
                  variant="tertiary"
                >
                  {copy(locale, track.shortTitle)}
                  <ArrowRight className="size-3.5" />
                </ButtonLink>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="paper-panel motion-card metric-card rounded-md p-4">
                <p className="text-2xl font-semibold text-primary">2018</p>
                <p className="mt-2 text-sm leading-6 text-secondary">
                  {t("Teaching since")}
                </p>
              </div>
              <div className="paper-panel motion-card metric-card rounded-md p-4">
                <p className="text-2xl font-semibold text-primary">60+</p>
                <p className="mt-2 text-sm leading-6 text-secondary">
                  {t("Countries worldwide")}
                </p>
              </div>
              <div className="paper-panel motion-card metric-card rounded-md p-4">
                <p className="text-2xl font-semibold text-primary">4</p>
                <p className="mt-2 text-sm leading-6 text-secondary">
                  {t("Focused training tracks")}
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal className="space-y-4" delay={0.08}>
            <div className="grid gap-3 sm:grid-cols-2">
              {qualifications.map(({ title, description, Icon }) => (
                <div
                  className="paper-panel motion-card qualification-card rounded-md border border-primary/8 p-4 shadow-sm"
                  key={title}
                >
                  <Icon className="size-5 text-on-tertiary-container" />
                  <h2 className="mt-3 text-base leading-6">{t(title)}</h2>
                  <p className="mt-2 text-xs leading-5 text-secondary">
                    {t(description)}
                  </p>
                </div>
              ))}
            </div>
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

      <SectionShell
        description={t("Pick the page that matches your real goal. Each path shows who it helps, what we can train, real learner feedback, and the clearest next step.")}
        eyebrow={t("Choose your path")}
        title={t("Four focused ways to work together")}
      >
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {tracks.map((track, index) => (
            <Reveal className="paper-panel motion-card track-card rounded-md p-6" delay={index * 0.04} key={track.id}>
              <p className="eyebrow">{copy(locale, track.eyebrow)}</p>
              <h2 className="mt-3 text-2xl">{copy(locale, track.shortTitle)}</h2>
              <p className="muted-copy mt-3 text-sm leading-6">
                {copy(locale, track.description)}
              </p>
              <ButtonLink className="mt-5" href={`/programs/${track.slug}`} variant="tertiary">
                {t("View track")}
                <ArrowRight className="size-4" />
              </ButtonLink>
            </Reveal>
          ))}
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
        description={t("A closer look at real lessons across IELTS, Business English, General English, and teacher training.")}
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
            {t("Take the placement test")}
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
                  {t("Book now on Preply or choose a track page and register your interest in upcoming resources and training.")}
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
