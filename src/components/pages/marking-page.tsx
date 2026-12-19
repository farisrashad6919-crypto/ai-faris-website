import { ArrowRight, CheckCircle2, MessageSquare, PenLine, TrendingUp } from "lucide-react";

import { PageHero } from "@/components/sections/page-hero";
import { SectionShell } from "@/components/sections/section-shell";
import { ButtonLink } from "@/components/ui/button-link";
import { diagnosticOpen } from "@/config/ielts";
import { getBookingHref } from "@/config/site";
import type { Locale } from "@/i18n/routing";

const criteria = [
  { name: "Task Achievement / Task Response", body: "Did you answer the whole question, take a clear position, and support it with enough detail?" },
  { name: "Coherence and Cohesion", body: "Do the paragraphs have a job, does the argument move, and do the linking words help rather than decorate?" },
  { name: "Lexical Resource", body: "Is the vocabulary precise, varied and natural, and is the spelling under control?" },
  { name: "Grammatical Range and Accuracy", body: "Do you use a range of structures, and how often do errors get in the way of meaning?" },
];

export function MarkingPage({ locale }: { locale: Locale }) {
  return (
    <>
      <PageHero
        actions={
          <>
            <ButtonLink href={getBookingHref(locale)}>Book a lesson on Preply</ButtonLink>
            {diagnosticOpen ? (
              <ButtonLink href="/ielts-diagnostic" variant="secondary">
                Start with the free check
                <ArrowRight className="size-4" />
              </ButtonLink>
            ) : null}
          </>
        }
        aside={
          <div className="space-y-4">
            <h2 className="text-2xl">Four criteria, four reasons</h2>
            <p className="muted-copy text-sm leading-6">
              Every mark comes with a band on each criterion and a sentence explaining it. A number with no reason teaches you nothing.
            </p>
          </div>
        }
        description="Your writing is marked the way the exam marks it: four criteria, a band on each, and a reason you can act on. Speaking is marked live in a lesson, because it has to be heard."
        eyebrow="Step 4 of the journey"
        title="Writing marked, properly"
      />

      <SectionShell
        className="bg-surface-container-low/65"
        description="These are the four things every IELTS writing script is judged on, and the four things you get back."
        eyebrow="The four criteria"
        title="What your mark is made of"
      >
        <div className="grid gap-4 md:grid-cols-2">
          {criteria.map((criterion, index) => (
            <div className="paper-panel rounded-lg p-5 md:p-6" key={criterion.name}>
              <p className="eyebrow eyebrow-card">Criterion {index + 1}</p>
              <h3 className="mt-2 text-2xl">{criterion.name}</h3>
              <p className="muted-copy mt-2 text-sm leading-6">{criterion.body}</p>
            </div>
          ))}
        </div>
        <p className="muted-copy mt-4 text-sm leading-6">
          The overall band is the mean of the four, rounded to the nearest half band. That is the same arithmetic the exam uses, and it is why a strong vocabulary cannot rescue an answer that missed the question.
        </p>
      </SectionShell>

      <SectionShell
        description="From the answer you send to the mark you read, and what happens in between."
        eyebrow="How it works"
        title="Three steps"
      >
        <ol className="grid gap-4 md:grid-cols-3">
          {[
            { icon: PenLine, title: "1. You write and send", body: "Task 1 or Task 2, under the clock if you want the practice. Your answer is fixed once you send it, so the mark is of what you actually wrote." },
            { icon: MessageSquare, title: "2. I mark it", body: "A band and a reason on each of the four criteria, plus the one thing to fix before the next answer." },
            { icon: TrendingUp, title: "3. You see it and it adds up", body: "The mark appears in your student page with its reasons, and joins your band history by criterion, so you can see which of the four is holding you back." },
          ].map((step) => (
            <li className="paper-panel rounded-lg p-5" key={step.title}>
              <step.icon className="size-5 text-tertiary" />
              <h3 className="mt-3 text-xl">{step.title}</h3>
              <p className="muted-copy mt-2 text-sm leading-6">{step.body}</p>
            </li>
          ))}
        </ol>
      </SectionShell>

      <SectionShell
        description="Two things people ask before they send the first answer."
        eyebrow="Straight answers"
        title="What this is not"
      >
        <ul className="grid gap-3">
          {[
            { title: "It is not an official IELTS score", body: "I am not an exam centre. A marked practice answer tells you where you are and what to fix. Only the test gives you a band that counts." },
            { title: "It is not speaking marking on the site", body: "Speaking is marked live, in a lesson, because fluency and pronunciation have to be heard. The site does not score your speaking." },
          ].map((item) => (
            <li className="flex gap-3 rounded-lg border border-outline-variant/40 p-4" key={item.title}>
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-tertiary" />
              <div>
                <p className="font-semibold text-primary">{item.title}</p>
                <p className="muted-copy mt-1 text-sm leading-6">{item.body}</p>
              </div>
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
