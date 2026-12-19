import { ArrowRight, BookOpen, Headphones, Mic, PenLine, SpellCheck } from "lucide-react";

import { PageHero } from "@/components/sections/page-hero";
import { SectionShell } from "@/components/sections/section-shell";
import { ButtonLink } from "@/components/ui/button-link";
import { diagnosticOpen } from "@/config/ielts";
import { getBookingHref } from "@/config/site";
import type { Locale } from "@/i18n/routing";

const skills = [
  {
    icon: Headphones,
    name: "Listening",
    body: "One section at a time, with the transcript checked only after you have answered. The point is the question type you missed, not the score.",
    action: null,
  },
  {
    icon: BookOpen,
    name: "Reading",
    body: "Timed sections, then a review of every wrong answer by question type: True/False/Not Given, matching headings, summary completion. Each one needs a different method.",
    action: diagnosticOpen ? { label: "Free reading check", href: "/ielts-diagnostic" } : null,
  },
  {
    icon: PenLine,
    name: "Writing",
    body: "Task 1 and Task 2, written under the clock, then marked on the four criteria with a reason for each band. One rewrite per marked answer is where the improvement lives.",
    action: { label: "How marking works", href: "/ielts-marking" },
  },
  {
    icon: Mic,
    name: "Speaking",
    body: "Part 1, 2 and 3 out loud, recorded on your phone, then listened to once. Fluency and pronunciation have to be heard, so this happens in lessons, not on the site.",
    action: null,
  },
  {
    icon: SpellCheck,
    name: "Grammar and vocabulary",
    body: "Not a general grammar course. The tenses and structures that cost IELTS marks, and the precise words for the topics that come up again and again.",
    action: { label: "Tense mastery test", href: "/placement-test" },
  },
];

export function ResourcesIelts({ locale }: { locale: Locale }) {
  return (
    <>
      <PageHero
        actions={
          <>
            {diagnosticOpen ? (
              <ButtonLink href="/ielts-diagnostic">
                Free reading check
                <ArrowRight className="size-4" />
              </ButtonLink>
            ) : null}
            <ButtonLink href={getBookingHref(locale)} variant="secondary">Book a lesson on Preply</ButtonLink>
          </>
        }
        aside={
          <div className="space-y-4">
            <h2 className="text-2xl">Available now</h2>
            <ul className="grid gap-2 text-sm leading-6 text-secondary">
              <li>The free IELTS reading and listening check</li>
              <li>The tense mastery test, for grammar accuracy</li>
              <li>The free American phonetics course</li>
            </ul>
          </div>
        }
        description="Practice chosen by the skill that is costing you marks, not by what happens to be on the shelf. Everything here is free, and what is not ready yet is listed as not ready."
        eyebrow="Step 4 of the journey"
        title="Practice that fits your gaps"
      />

      <SectionShell
        className="bg-surface-container-low/65"
        description="Five skills, what to do in each, and the honest truth about which ones can be practised alone."
        eyebrow="By skill"
        title="Where the marks actually come from"
      >
        <ul className="grid gap-4">
          {skills.map((skill) => (
            <li className="paper-panel rounded-lg p-5 md:p-6" key={skill.name}>
              <div className="flex items-start gap-4">
                <div className="rounded-sm bg-tertiary-fixed/55 p-2 text-tertiary">
                  <skill.icon className="size-5" />
                </div>
                <div>
                  <h3 className="text-2xl">{skill.name}</h3>
                  <p className="muted-copy mt-2 text-sm leading-6">{skill.body}</p>
                  {skill.action ? (
                    <ButtonLink className="mt-3" href={skill.action.href} variant="secondary">
                      {skill.action.label}
                      <ArrowRight className="size-4" />
                    </ButtonLink>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </SectionShell>

      <SectionShell
        description="Listed because it exists and it is free, not because it is IELTS. It is where to start if people ask you to repeat yourself."
        eyebrow="Also free"
        title="Pronunciation, if that is your gap"
      >
        <div className="paper-panel rounded-lg p-5 md:p-6">
          <h3 className="text-2xl">American English phonetics course</h3>
          <p className="muted-copy mt-2 text-sm leading-6">
            The sounds, stress and connected speech that make English hard to follow, with practice in each lesson. Useful for speaking, and for listening, because you cannot hear a distinction you cannot make.
          </p>
          <ButtonLink className="mt-4" href="/american-english-phonetics-course" variant="secondary">
            Open the course
            <ArrowRight className="size-4" />
          </ButtonLink>
        </div>
      </SectionShell>

      <SectionShell
        description="Nothing on this list is pretending to be available. When each one is written and checked, it moves up the page."
        eyebrow="Not ready yet"
        title="In preparation"
      >
        <ul className="grid gap-2">
          {[
            "Writing Task 1 guides for each chart type, with a marked example",
            "Writing Task 2 question types and the paragraph shape each one needs",
            "Speaking Part 2 topic cards with model answers, recorded",
            "Reading question-type drills, one method per type",
          ].map((item) => (
            <li className="flex gap-2 text-sm leading-6 text-secondary" key={item}>
              <span aria-hidden="true" className="text-tertiary">-</span>
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href={getBookingHref(locale)}>Book a lesson on Preply</ButtonLink>
          <ButtonLink href="/ielts-plan" variant="secondary">Plan your weeks</ButtonLink>
        </div>
      </SectionShell>
    </>
  );
}
