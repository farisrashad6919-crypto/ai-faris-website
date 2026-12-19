import { PageHero } from "@/components/sections/page-hero";
import { SectionShell } from "@/components/sections/section-shell";
import { ButtonLink } from "@/components/ui/button-link";
import { getBookingHref } from "@/config/site";
import { copy } from "@/content/locale-copy";
import { tracks } from "@/content/tracks";
import type { Locale } from "@/i18n/routing";

export function FaqPage({ locale }: { locale: Locale }) {
  const t = (value: string) => copy(locale, value);
  const ieltsFaq = tracks.find((track) => track.id === "ielts")?.faq ?? [];
  const businessFaq = tracks.find((track) => track.id === "business")?.faq ?? [];
  const generalTrackFaq = tracks.find((track) => track.id === "general")?.faq ?? [];
  const pick = (items: { question: string; answer: string }[], question: string) =>
    items.filter((item) => item.question === question);
  const generalFaq = [
    {
      question: "Where should I book a lesson?",
      answer:
        "Preply remains the main booking destination and the fastest way to book a focused first session.",
    },
    {
      question: "What can I use the contact form for?",
      answer:
        "Use it for courses, webinars, training sessions, placement tests, and updates about a specific track.",
    },
    {
      question: "Is email required?",
      answer:
        "Email is optional. WhatsApp or email is required so there is at least one way to reach you.",
    },
    {
      question: "Can I see real class moments?",
      answer:
        "Yes. You can explore selected lesson moments across IELTS, Business English, and General English.",
    },
  ];

  // English only: questions regrouped by where the student is, every question and
  // answer kept word for word. Other locales keep the track-by-track page.
  const englishBlocks = [
    {
      label: "Before you start",
      items: [
        ...pick(generalFaq, "Where should I book a lesson?"),
        ...pick(generalFaq, "Is email required?"),
        ...pick(generalFaq, "Can I see real class moments?"),
      ],
    },
    {
      label: "The check and the plan",
      items: [
        ...pick(generalTrackFaq, "Is this suitable if I understand English but cannot speak?"),
        ...pick(ieltsFaq, "Is this suitable for serious teen candidates?"),
        ...pick(generalTrackFaq, "Can teenagers join?"),
      ],
    },
    {
      label: "Lessons and marking",
      items: [
        ...pick(ieltsFaq, "Can we focus mainly on speaking?"),
        ...pick(ieltsFaq, "Do you help with writing?"),
        ...pick(businessFaq, "Will I receive correction?"),
        ...pick(generalTrackFaq, "Will lessons include grammar?"),
      ],
    },
    {
      label: "Booking and paying",
      items: [...pick(generalFaq, "What can I use the contact form for?")],
    },
    {
      label: "Business and general English",
      items: [
        ...pick(businessFaq, "Can lessons focus on my job?"),
        ...pick(businessFaq, "Can we practice interviews?"),
      ],
    },
  ].filter((block) => block.items.length > 0);

  return (
    <>
      <PageHero
        actions={
          <>
            <ButtonLink className="cta-demote-xl" href={getBookingHref(locale)}>{t("Book on Preply")}</ButtonLink>
            <ButtonLink href="/contact" variant="secondary">
              {t("Send an inquiry")}
            </ButtonLink>
          </>
        }
        description={t(locale === "en" ? "Answers about booking, how marking works, and what the lessons are like." : "Answers about booking, inquiries, real class moments, and the three English training tracks.")}
        eyebrow={t("FAQ")}
        title={t(locale === "en" ? "Questions before you start" : "Questions before you choose a track")}
      />

      {locale === "en" ? (
        englishBlocks.map((block, index) => (
          <SectionShell
            className={index === 0 ? "bg-surface-container-low/65" : "border-t ghost-divider"}
            key={block.label}
            title={block.label}
          >
            <div className="grid gap-4">
              {block.items.map((item) => (
                <details className="paper-panel rounded-md p-5" key={item.question}>
                  <summary className="font-semibold text-primary">{t(item.question)}</summary>
                  <p className="muted-copy mt-3 text-base leading-7">{t(item.answer)}</p>
                </details>
              ))}
            </div>
          </SectionShell>
        ))
      ) : (
        <>
          <SectionShell
            className="bg-surface-container-low/65"
            eyebrow={t("General")}
            title={t("Booking, contact, and next steps")}
          >
            <div className="grid gap-4">
              {generalFaq.map((item) => (
                <details className="paper-panel rounded-md p-5" key={item.question}>
                  <summary className="font-semibold text-primary">{t(item.question)}</summary>
                  <p className="muted-copy mt-3 text-base leading-7">{t(item.answer)}</p>
                </details>
              ))}
            </div>
          </SectionShell>

          {tracks.map((track) => (
            <SectionShell
              className="border-t ghost-divider"
              description={copy(locale, track.description)}
              eyebrow={copy(locale, track.eyebrow)}
              key={track.id}
              title={copy(locale, track.title)}
            >
              <div className="grid gap-4">
                {track.faq.map((item) => (
                  <details className="paper-panel rounded-md p-5" key={item.question}>
                    <summary className="font-semibold text-primary">{t(item.question)}</summary>
                    <p className="muted-copy mt-3 text-base leading-7">{t(item.answer)}</p>
                  </details>
                ))}
              </div>
            </SectionShell>
          ))}
        </>
      )}
    </>
  );
}
