"use client";

import { useState } from "react";

const BANDS = ["4.0", "4.5", "5.0", "5.5", "6.0", "6.5", "7.0", "7.5", "8.0", "8.5", "9.0"];

type Phase = { label: string; weeks: string; items: string[] };

function buildPlan(weeks: number, gap: number): Phase[] {
  const block = (part: number) => Math.max(1, Math.round(weeks * part));
  const blocks: Phase[] = [
    {
      label: "First",
      weeks: `week${block(0.25) === 1 ? "" : "s"} 1 to ${block(0.25)}`,
      items: [
        "Take the free reading and listening check and keep the list of question types you missed.",
        "Write one Task 2 answer and send it to be marked, so we start from a real band and not a guess.",
        "Learn the shape of the two writing tasks: what each paragraph is for.",
      ],
    },
    {
      label: "Middle",
      weeks: `week${block(0.25) + 1 === block(0.75) ? "" : "s"} ${block(0.25) + 1} to ${block(0.75)}`,
      items: [
        gap >= 1 ? "Two marked writing answers a week, one Task 1 and one Task 2, each rewritten once after the mark." : "One marked writing answer a week, rewritten once after the mark.",
        "Timed reading: one full section a week, then review every wrong answer and name the question type.",
        "Listening: one section a week, with the transcript checked only after you answer.",
        "Speaking: practise one Part 2 topic a week out loud, recorded on your phone, then listen once.",
      ],
    },
    {
      label: "Last",
      weeks: `week${block(0.75) + 1 === weeks ? "" : "s"} ${block(0.75) + 1} to ${weeks}`,
      items: [
        "Two full timed mocks, writing included, in exam conditions.",
        "Review the marked work and fix only the two weakest criteria.",
        "Speaking under time pressure: full Part 1, 2 and 3 runs without stopping.",
      ],
    },
  ];
  return blocks.filter((phase) => phase.weeks.length > 0);
}

export function PlanBuilder() {
  const [current, setCurrent] = useState("6.0");
  const [target, setTarget] = useState("7.0");
  const [exam, setExam] = useState("");
  const [result, setResult] = useState<{ weeks: number; gap: number; phases: Phase[]; error?: string } | null>(null);

  function build() {
    if (!exam) {
      setResult({ weeks: 0, gap: 0, phases: [], error: "Choose your exam date first." });
      return;
    }
    const days = Math.ceil((new Date(`${exam}T00:00:00`).getTime() - Date.now()) / 86_400_000);
    if (Number.isNaN(days) || days < 1) {
      setResult({ weeks: 0, gap: 0, phases: [], error: "Pick a date in the future." });
      return;
    }
    const weeks = Math.max(1, Math.round(days / 7));
    const gap = Number(target) - Number(current);
    setResult({ weeks, gap, phases: buildPlan(weeks, gap) });
  }

  return (
    <div className="paper-panel rounded-lg p-5 md:p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="grid gap-1 text-sm font-semibold">
          Band now
          <select className="premium-input" onChange={(event) => setCurrent(event.target.value)} value={current}>
            {BANDS.map((band) => <option key={band} value={band}>{band}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Band you need
          <select className="premium-input" onChange={(event) => setTarget(event.target.value)} value={target}>
            {BANDS.map((band) => <option key={band} value={band}>{band}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">
          Exam date
          <input className="premium-input" onChange={(event) => setExam(event.target.value)} type="date" value={exam} />
        </label>
      </div>
      <button className="button-primary mt-4" onClick={build} type="button">Build the sketch</button>

      {result?.error ? <p className="mt-4 text-sm font-semibold text-error" role="alert">{result.error}</p> : null}

      {result && !result.error ? (
        <div className="mt-5 grid gap-4" role="status">
          <p className="text-sm text-secondary">
            {result.weeks} week{result.weeks === 1 ? "" : "s"} until your exam, {result.gap > 0 ? `${result.gap.toFixed(1)} band${result.gap === 1 ? "" : "s"} to find` : "at or above your target"}.
            {result.gap >= 2 ? " That is a large jump for the time you have. Be ready to move the date or the target." : ""}
          </p>
          <ol className="grid gap-3">
            {result.phases.map((phase) => (
              <li className="rounded-md bg-surface-container-low/70 p-4" key={phase.label}>
                <p className="text-sm font-semibold text-primary">{phase.label} block, {phase.weeks}</p>
                <ul className="mt-2 list-inside list-disc text-sm leading-6 text-secondary">
                  {phase.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </li>
            ))}
          </ol>
          <p className="text-xs leading-5 text-secondary">
            This is a shape for your weeks, not a promise about a band. Nothing here is saved and nothing is sent.
            The real plan comes from your first marked answer and the four criteria it shows.
          </p>
        </div>
      ) : null}
    </div>
  );
}
