import { ArrowRight, Target } from "lucide-react";

import { PageHero } from "@/components/sections/page-hero";
import { SectionShell } from "@/components/sections/section-shell";
import { ButtonLink } from "@/components/ui/button-link";
import { Link } from "@/i18n/navigation";
import { getBookingHref } from "@/config/site";
import type { Locale } from "@/i18n/routing";

/*
 * English programmes page: one programme, IELTS, with the other work kept findable
 * in a single line each rather than competing in the header.
 */
const alsoAvailable = [
  { href: "/programs/business-english", title: "Business English", body: "Meetings, email and interviews for working professionals." },
  { href: "/programs/general-english", title: "General English", body: "Everyday fluency for adults and teenagers." },
  { href: "/american-english-phonetics-course", title: "American phonetics course", body: "A free course on the sounds that give you away." },
];

export function ProgramsIelts({ locale }: { locale: Locale }) {
  return (
    <>
      <PageHero
        actions={
          <>
            <ButtonLink className="cta-demote-xl" href={getBookingHref(locale)}>Book on Preply</ButtonLink>
            <ButtonLink href="/contact" variant="secondary">Ask a question</ButtonLink>
          </>
        }
        aside={
          <div className="space-y-4">
            <h2 className="text-2xl">Academic and General Training</h2>
            <p className="muted-copy text-sm leading-6">
              One programme, two versions of the test, and the same teacher marking every answer you send.
            </p>
          </div>
        }
        description="IELTS preparation with Faris Rashad: find your level, plan to your date, practise what costs you marks, and get your writing marked against the four criteria."
        eyebrow="The programme"
        title="IELTS preparation"
      />

      <SectionShell
        className="bg-surface-container-low/65"
        description="In the order you use it, from the free check to the progress you can see."
        eyebrow="Inside the programme"
        title="What the programme gives you"
      >
        <div className="grid gap-5 md:grid-cols-2">
          {[
            { title: "1. The free check", body: "Reading and listening, raw marks and missed question types. No band, because a short quiz cannot give one honestly." },
            { title: "2. Your plan", body: "Target band, exam date, weeks available, and what to do this week." },
            { title: "3. Practice that fits", body: "Exercises chosen from the question types your own answers got wrong." },
            { title: "4. Writing marked properly", body: "Task 1 and Task 2, banded on all four criteria, with a reason for each." },
            { title: "5. Speaking, marked live", body: "Part 1, 2 and 3 in a lesson, with the fluency, vocabulary, grammar and pronunciation notes that move a band. Speaking is marked by me while we talk, not on this site." },
            { title: "6. Progress you can see", body: "Your band history by criterion, so the next lesson is about the weakest one." },
          ].map((item) => (
            <div className="paper-panel rounded-lg p-5 md:p-6" key={item.title}>
              <div className="flex items-start gap-4">
                <div className="rounded-sm bg-tertiary-fixed/55 p-2 text-tertiary">
                  <Target className="size-5" />
                </div>
                <div>
                  <h2 className="text-2xl">{item.title}</h2>
                  <p className="muted-copy mt-2 text-base leading-7">{item.body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink href="/programs/ielts-test-prep">
            The IELTS programme in detail
            <ArrowRight className="size-4" />
          </ButtonLink>
          <ButtonLink href={getBookingHref(locale)} variant="secondary">Book on Preply</ButtonLink>
        </div>
      </SectionShell>

      <SectionShell
        description="I still teach these. They are not in the header because the site is about IELTS now, but nothing has been taken away."
        eyebrow="Also available"
        title="Other work I take on"
      >
        <ul className="grid gap-3">
          {alsoAvailable.map((item) => (
            <li key={item.href}>
              <Link className="paper-panel flex flex-wrap items-baseline justify-between gap-2 rounded-lg p-4" href={item.href}>
                <span className="text-lg">{item.title}</span>
                <span className="muted-copy text-sm">{item.body}</span>
              </Link>
            </li>
          ))}
        </ul>
      </SectionShell>
    </>
  );
}
