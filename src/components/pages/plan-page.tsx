import { ArrowRight, CalendarDays, CheckCircle2, ClipboardCheck, Clock, Target } from "lucide-react";

import { PlanBuilder } from "@/components/pages/plan-builder";
import { PageHero } from "@/components/sections/page-hero";
import { SectionShell } from "@/components/sections/section-shell";
import { ButtonLink } from "@/components/ui/button-link";
import { diagnosticOpen } from "@/config/ielts";
import { getBookingHref } from "@/config/site";
import type { Locale } from "@/i18n/routing";

export function PlanPage({ locale }: { locale: Locale }) {
  return (
    <>
      <PageHero
        actions={
          <>
            <ButtonLink href="#plan">Build a plan sketch</ButtonLink>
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
            <h2 className="text-2xl">Three things decide the plan</h2>
            <ul className="grid gap-3 text-sm leading-6 text-secondary">
              <li className="flex gap-2"><Target className="mt-0.5 size-4 shrink-0 text-tertiary" />The band you need, not the band you would like.</li>
              <li className="flex gap-2"><CalendarDays className="mt-0.5 size-4 shrink-0 text-tertiary" />The date of your test, which sets the weeks you actually have.</li>
              <li className="flex gap-2"><Clock className="mt-0.5 size-4 shrink-0 text-tertiary" />The hours a week you can really give it. Two honest hours beat ten imaginary ones.</li>
            </ul>
          </div>
        }
        description="A target band, an exam date and the weeks you have. This page turns those three into a shape for your weeks, and tells you honestly when the gap is too big for the time."
        eyebrow="Step 2 of the journey"
        title="Set your band and your date"
      />

      <SectionShell
        className="bg-surface-container-low/65"
        description="Nothing is saved and nothing is sent. It runs in your browser and disappears when you close the page."
        eyebrow="Plan sketch"
        title="Your weeks, in order"
      >
        <div id="plan">
          <PlanBuilder />
        </div>
      </SectionShell>

      <SectionShell
        description="A sketch is a shape. The real plan comes from your own answers, marked against the four criteria."
        eyebrow="What turns a sketch into a plan"
        title="Three things I need to see first"
      >
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: "One writing answer", body: "Task 1 or Task 2, written under time. That gives a band on all four criteria and a list of what to fix first." },
            { title: "A reading or listening check", body: "The question types you miss tell us where the practice hours go. Guessing wastes them." },
            { title: "A speaking sample", body: "Two minutes on a Part 2 topic shows fluency, vocabulary, grammar and pronunciation in one go." },
          ].map((item) => (
            <div className="paper-panel rounded-lg p-5" key={item.title}>
              <h3 className="flex items-center gap-2 text-xl"><ClipboardCheck className="size-4 text-tertiary" />{item.title}</h3>
              <p className="muted-copy mt-2 text-sm leading-6">{item.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href={getBookingHref(locale)}>Book the first lesson on Preply</ButtonLink>
          <ButtonLink href="/ielts-marking" variant="secondary">How marking works</ButtonLink>
        </div>
      </SectionShell>

      <SectionShell
        description="The three mistakes that cost people a band, and what to do instead."
        eyebrow="Before you start"
        title="What the plan is not"
      >
        <ul className="grid gap-3">
          {[
            { title: "It is not a promise about a band", body: "Nobody honest can tell you that twelve weeks of work equals half a band before they have seen you write and speak." },
            { title: "It is not a list of tips", body: "A plan is what you do on Tuesday evening, not a page of advice you read once and close." },
            { title: "It is not the same for everyone", body: "The gap between 6.0 and 6.5 in writing is usually grammar and task response. The gap between 7.0 and 7.5 is usually precision. Different work." },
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
      </SectionShell>
    </>
  );
}
