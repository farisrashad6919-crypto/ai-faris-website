"use client";

import { useRef, useState, useTransition } from "react";

import { answerPlacementAction, startPlacementAction, type PlacementStep, type PublicQuestion } from "../placement/actions";
import type { PlacementResult } from "../placement/engine";

type Props = {
  /** Present when the quiz was opened through a student's private link. The result is then saved to them. */
  studentToken?: string;
  /** Where "Back to my page" goes. */
  backHref?: string;
};

const LEVEL_NOTE: Record<string, string> = {
  "Pre-A1": "Below A1. Start with the basics and build up.",
  A1: "Beginner.",
  A2: "Elementary.",
  B1: "Intermediate.",
  B2: "Upper-intermediate.",
  C1: "Advanced.",
  C2: "Proficient.",
};

export function PlacementQuiz({ studentToken, backHref }: Props) {
  const [phase, setPhase] = useState<"intro" | "question" | "done">("intro");
  const [sealed, setSealed] = useState("");
  const [question, setQuestion] = useState<PublicQuestion | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<{ data: PlacementResult; saved: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const shownAt = useRef(0);

  function apply(step: PlacementStep) {
    if (step.status === "question") {
      setSealed(step.state);
      setQuestion(step.question);
      setSelected(null);
      setPhase("question");
      setError(null);
      shownAt.current = performance.now();
    } else if (step.status === "done") {
      setResult({ data: step.result, saved: step.saved });
      setPhase("done");
    } else {
      setError(step.message);
    }
  }

  function start() {
    startTransition(async () => apply(await startPlacementAction()));
  }

  function submit() {
    if (!question || selected === null) return;
    const ms = Math.round(performance.now() - shownAt.current);
    startTransition(async () => apply(await answerPlacementAction(sealed, question.id, selected, ms, studentToken)));
  }

  if (phase === "intro") {
    return (
      <div className="flex flex-col gap-4">
        <p className="muted-copy text-base leading-7">
          This is a short grammar quiz. It adapts to your answers, so it gets harder as you do well. It takes about five
          to ten minutes. Answer without looking anything up. Pick the best answer for each sentence.
        </p>
        <p className="muted-copy text-sm leading-6">
          The result is a starting estimate of your grammar level. It is not an IELTS band score.
          {studentToken ? " Your result will be saved to your page." : ""}
        </p>
        <div>
          <button className="button-primary" disabled={pending} onClick={start} type="button">
            Start the quiz
          </button>
        </div>
        {error ? <p className="text-sm text-error" role="alert">{error}</p> : null}
      </div>
    );
  }

  if (phase === "done" && result) {
    return (
      <div className="flex flex-col gap-5">
        <div>
          <p className="eyebrow">Your estimated level</p>
          <p className="font-display text-6xl font-semibold text-primary md:text-7xl" data-testid="placement-level">
            {result.data.level}
          </p>
          <p className="muted-copy mt-1 text-base">{LEVEL_NOTE[result.data.level]}</p>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {result.data.breakdown.map((row) => (
            <li className="rounded-md border border-outline-variant/50 bg-surface-container-lowest/70 px-4 py-3 text-sm" key={row.level}>
              <span className="font-semibold text-primary">{row.level}</span>
              <span className="muted-copy"> · {row.correct} of {row.asked} correct · {row.outcome}</span>
            </li>
          ))}
        </ul>
        <p className="muted-copy text-sm leading-6">
          This is a provisional grammar estimate. Your teacher will confirm your level in your lessons.
          {result.saved ? " It has been saved to your page." : ""}
        </p>
        {backHref ? (
          <div>
            <a className="button-primary" href={backHref}>Back to my page</a>
          </div>
        ) : (
          <div>
            <button className="button-secondary" onClick={() => { setPhase("intro"); setResult(null); }} type="button">
              Take it again
            </button>
          </div>
        )}
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="flex flex-col gap-5">
      <p className="eyebrow" aria-live="polite">Question {question.number}</p>
      <p className="font-display text-2xl leading-snug text-primary md:text-3xl">{question.stem}</p>
      <fieldset className="flex flex-col gap-2.5">
        <legend className="sr-only">Choose the best answer</legend>
        {question.options.map((option, index) => (
          <label
            className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-base ${
              selected === index ? "border-accent-blue bg-accent-pale-blue" : "border-outline-variant/60 bg-surface-container-lowest/80"
            }`}
            key={option + index}
          >
            <input checked={selected === index} className="size-5 accent-[#2d65de]" name="answer" onChange={() => setSelected(index)} type="radio" />
            <span>{option}</span>
          </label>
        ))}
      </fieldset>
      {error ? <p className="text-sm text-error" role="alert">{error}</p> : null}
      <div>
        <button className="button-primary" disabled={selected === null || pending} onClick={submit} type="button">
          {pending ? "Checking..." : "Next"}
        </button>
      </div>
    </div>
  );
}
