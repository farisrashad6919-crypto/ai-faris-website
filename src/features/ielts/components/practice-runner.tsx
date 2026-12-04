"use client";

import { useState, useTransition } from "react";

import { answerPracticeAction, type DrillResult } from "../student-actions";
import type { PublicPracticeItem } from "../practice/select";

export function PracticeRunner({ token, items }: { token: string; items: PublicPracticeItem[] }) {
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [result, setResult] = useState<DrillResult | null>(null);
  const [score, setScore] = useState(0);
  const [pending, startTransition] = useTransition();

  if (items.length === 0) return <p className="muted-copy text-base">No practice items for this yet. Check back soon.</p>;

  if (index >= items.length) {
    return (
      <div className="flex flex-col gap-4" data-testid="practice-done">
        <p className="font-display text-4xl font-semibold text-primary">{score} of {items.length}</p>
        <p className="muted-copy text-base leading-7">Set finished. Open practice again for a new set. Items you missed come back first.</p>
        <div className="flex flex-wrap gap-3">
          <a className="button-primary" href={`/ielts/s/${token}/practice`}>New set</a>
          <a className="button-secondary" href={`/ielts/s/${token}`}>Back to my page</a>
        </div>
      </div>
    );
  }

  const item = items[index];

  function check() {
    if (choice === null) return;
    startTransition(async () => {
      const res = await answerPracticeAction(token, item.id, choice);
      setResult(res);
      if (res.ok && res.correct) setScore((s) => s + 1);
    });
  }

  function next() {
    setIndex((i) => i + 1);
    setChoice(null);
    setResult(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="eyebrow">
        {item.skill === "task1" ? "Task 1 drill" : item.skill === "grammar" ? "Grammar" : "Vocabulary"} · {index + 1} of {items.length}
      </p>
      <p className="font-display text-2xl leading-snug text-primary md:text-3xl">{item.stem}</p>
      <fieldset className="flex flex-col gap-2.5" disabled={Boolean(result)}>
        <legend className="sr-only">Choose the best answer</legend>
        {item.options.map((option, i) => {
          const state = result?.ok ? (i === result.answerIndex ? "right" : i === choice ? "wrong" : "") : choice === i ? "picked" : "";
          const styles: Record<string, string> = {
            right: "border-emerald-600 bg-emerald-50",
            wrong: "border-error bg-accent-pale-red",
            picked: "border-accent-blue bg-accent-pale-blue",
            "": "border-outline-variant/60 bg-surface-container-lowest/80",
          };
          return (
            <label className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-base ${styles[state]}`} key={option + i}>
              <input checked={choice === i} className="size-5 accent-[#2d65de]" name="answer" onChange={() => setChoice(i)} type="radio" />
              <span>{option}</span>
            </label>
          );
        })}
      </fieldset>
      {result?.ok ? (
        <div aria-live="polite" className="rounded-md border border-outline-variant/50 bg-surface-container-lowest/80 p-4 text-base leading-7">
          <p className={`font-semibold ${result.correct ? "text-emerald-700" : "text-error"}`}>{result.correct ? "Correct" : "Not quite"}</p>
          <p className="muted-copy">{result.explanation}</p>
        </div>
      ) : null}
      <div>
        {result?.ok ? (
          <button className="button-primary" onClick={next} type="button">{index + 1 === items.length ? "Finish" : "Next"}</button>
        ) : (
          <button className="button-primary" disabled={choice === null || pending} onClick={check} type="button">{pending ? "Checking..." : "Check"}</button>
        )}
      </div>
    </div>
  );
}
