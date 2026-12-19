import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, Compass, LineChart, PenLine, Target } from "lucide-react";

import { SectionShell } from "@/components/sections/section-shell";
import { ButtonLink } from "@/components/ui/button-link";
import { Reveal } from "@/components/ui/reveal";
import { diagnosticOpen } from "@/config/ielts";
import { getBookingHref } from "@/config/site";
import type { Locale } from "@/i18n/routing";

/*
 * The IELTS journey, in the order a student actually walks it.
 * English copy only for now: the other seven locales keep their current home page
 * until their own translated copy is written.
 */
const steps = [
  {
    icon: Compass,
    title: "Find where you are",
    body: "Take the free reading and listening check. You get raw marks, the question types you missed, and what to practise first. No band, because a short quiz cannot give you one honestly.",
    href: diagnosticOpen ? "/ielts-diagnostic" : null,
    cta: "Take the free check",
  },
  {
    icon: Target,
    title: "Set your band and your date",
    body: "Your target band, your exam date and the weeks you have. That turns a wish into a plan you can follow this week.",
    href: "/ielts-plan",
    cta: "Build the plan",
  },
  {
    icon: BookOpen,
    title: "Practise the right things",
    body: "Reading, listening, writing and speaking practice chosen from the question types that cost you marks, not from a generic course list.",
    href: "/resources",
    cta: "Practice library",
  },
  {
    icon: PenLine,
    title: "Get your writing marked",
    body: "Send a Task 1 or Task 2 answer and I mark it against the four IELTS criteria, with a reason for each band, not just a number.",
    href: "/ielts-marking",
    cta: "How marking works",
  },
  {
    icon: LineChart,
    title: "Watch the band move",
    body: "Every released mark lands in your student page: band history by criterion, so you can see which of the four is holding you back.",
    href: null,
    cta: null,
  },
  {
    icon: CalendarDays,
    title: "Book the lessons you need",
    body: "Speaking practice and the work your marks show you need, booked on Preply. Lessons are for the gaps the practice cannot close alone.",
    href: null,
    cta: null,
  },
] as const;

export function HomeJourney({ locale }: { locale: Locale }) {
  return (
    <>
      <SectionShell
        className="bg-surface-container-low/65"
        description="Six steps, in the order that actually moves a band. Start anywhere, but start."
        eyebrow="The IELTS journey"
        title="From where you are to the band you need"
      >
        <ol className="grid gap-4 md:grid-cols-2">
          {steps.map((step, index) => (
            <Reveal className="paper-panel flex gap-4 rounded-lg p-5 md:p-6" delay={index * 0.04} key={step.title}>
              <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-tertiary-fixed/60 font-display text-sm text-tertiary">
                {index + 1}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <step.icon className="size-4 text-secondary" />
                  <h3 className="text-xl">{step.title}</h3>
                </div>
                <p className="muted-copy mt-2 text-sm leading-6">{step.body}</p>
                {index === steps.length - 1 ? (
                  <ButtonLink className="mt-4" href={getBookingHref(locale)}>
                    Book on Preply
                    <ArrowRight className="size-4" />
                  </ButtonLink>
                ) : step.href ? (
                  <ButtonLink className="mt-4" href={step.href} variant="secondary">
                    {step.cta}
                    <ArrowRight className="size-4" />
                  </ButtonLink>
                ) : null}
              </div>
            </Reveal>
          ))}
        </ol>
      </SectionShell>

      <SectionShell
        description="Academic and General Training, taught and marked by one teacher who sees every answer you send."
        eyebrow="One programme"
        title="IELTS preparation, start to test day"
      >
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { title: "Academic", body: "Task 1 charts and processes, Task 2 argument, and the reading and listening question types that decide your band." },
            { title: "General Training", body: "Letters, the shorter Task 2, and the reading sections that catch people out on test day." },
            { title: "Marked by me", body: "Four criteria, a reason for each band, and the next thing to fix. Not a score out of ten with a smile." },
          ].map((item) => (
            <div className="paper-panel rounded-lg p-5" key={item.title}>
              <h3 className="flex items-center gap-2 text-xl">
                <CheckCircle2 className="size-4 text-tertiary" />
                {item.title}
              </h3>
              <p className="muted-copy mt-2 text-sm leading-6">{item.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <ButtonLink href="/programs/ielts-test-prep">
            The IELTS programme
            <ArrowRight className="size-4" />
          </ButtonLink>
          <ButtonLink href={getBookingHref(locale)} variant="secondary">
            Book a lesson on Preply
          </ButtonLink>
        </div>
      </SectionShell>
    </>
  );
}
