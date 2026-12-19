"use client";

import { useActionState, useState } from "react";

import { saveMark } from "../tutor-actions";
import { CRITERIA, HALF_STEPS, bandLabel, criterionName, isBlankAnswer, storedOverall } from "../marking/criteria";
import type { WritingTask } from "../types";

type Props = {
  writingId: string;
  task: WritingTask;
  wordCount: number;
  published: boolean;
  initial: { bands: (number | null)[]; reasons: string[] };
  previous: (number | null)[];
};

const MIN_REASON = 10;

export function MarkingForm({ writingId, task, wordCount, published, initial, previous }: Props) {
  const [state, submit, pending] = useActionState(saveMark, { message: "" });
  const [bands, setBands] = useState<(number | "")[]>(initial.bands.map((band) => band ?? ""));
  const [reasons, setReasons] = useState(initial.reasons);
  const criteria = CRITERIA.writing;
  const complete = bands.every((band) => band !== "") && reasons.every((reason) => reason.trim().length >= MIN_REASON);
  const overall = bands.every((band) => band !== "") ? storedOverall(bands as number[], wordCount) : null;
  const missing = criteria.filter((_, index) => bands[index] === "" || reasons[index].trim().length < MIN_REASON).length;

  return (
    <form action={submit} className="grid gap-4">
      <input name="writing" type="hidden" value={writingId} />

      {criteria.map((criterion, index) => {
        const band = bands[index];
        const last = previous[index];
        return (
          <fieldset className="paper-panel rounded-lg p-4" key={criterion.name}>
            <legend className="px-1 text-sm font-semibold text-primary">{criterionName("writing", index, task)}</legend>
            <p className="muted-copy mb-3 text-xs leading-5">{criterion.hint}</p>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm font-semibold">
                Band
                <select
                  className="premium-input w-24"
                  name={`criterion_${index + 1}`}
                  onChange={(event) => {
                    const next = [...bands];
                    next[index] = event.target.value === "" ? "" : Number(event.target.value);
                    setBands(next);
                  }}
                  value={band}
                >
                  <option value="">-</option>
                  {HALF_STEPS.map((step) => (
                    <option key={step} value={step}>{bandLabel(step)}</option>
                  ))}
                </select>
              </label>
              {typeof last === "number" ? <span className="text-xs text-secondary">Last {bandLabel(last)}</span> : null}
            </div>
            <textarea
              className="premium-input mt-3 min-h-20 w-full text-sm"
              maxLength={2000}
              name={`reason_${index + 1}`}
              onChange={(event) => {
                const next = [...reasons];
                next[index] = event.target.value;
                setReasons(next);
              }}
              placeholder="What decided this band? One or two sentences."
              value={reasons[index]}
            />
          </fieldset>
        );
      })}

      <div className="glass-panel rounded-lg px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-primary">{overall === null ? "Overall -" : `Overall ${bandLabel(overall)}`}</p>
            {isBlankAnswer(wordCount) ? (
              <p className="text-xs text-tertiary">Under 21 words, so the stored mark is 1.0.</p>
            ) : (
              <p className="text-xs text-secondary">Mean of the four, rounded to the half band.</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!published ? (
              <button className="button-secondary" disabled={pending || !complete} name="intent" value="draft">
                Save draft
              </button>
            ) : null}
            <button className="button-primary" disabled={pending || !complete} name="intent" value="release">
              {pending ? "Saving…" : published ? "Save change" : "Release to student"}
            </button>
          </div>
        </div>
        {!complete ? (
          <p className="mt-2 text-xs text-secondary">
            {missing === 1 ? "One criterion still needs" : `${missing} criteria still need`} a band and a short reason (10 characters or more).
          </p>
        ) : null}
        {state.message ? <p className="mt-2" role={state.ok ? "status" : "alert"}>{state.message}</p> : null}
      </div>
    </form>
  );
}
