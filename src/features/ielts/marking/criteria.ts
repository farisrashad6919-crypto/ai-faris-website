import type { WritingTask } from "../types";

export type Rubric = "writing" | "speaking";

export type Criterion = { name: string; short: string; hint: string };

/*
 * The four IELTS criteria, in the order the database stores them.
 * Writing criterion 1 is Task Achievement for Task 1 and Task Response for Task 2.
 */
export const CRITERIA: Record<Rubric, Criterion[]> = {
  writing: [
    {
      name: "Task Achievement / Task Response",
      short: "Task",
      hint: "Did it answer the whole question, take a clear position and support it?",
    },
    {
      name: "Coherence and Cohesion",
      short: "Organisation",
      hint: "Paragraphs, linking, and a clear line through the answer.",
    },
    {
      name: "Lexical Resource",
      short: "Vocabulary",
      hint: "Range and precision of word choice; spelling.",
    },
    {
      name: "Grammatical Range and Accuracy",
      short: "Grammar",
      hint: "Sentence variety, and how often errors get in the way.",
    },
  ],
  speaking: [
    { name: "Fluency and Coherence", short: "Fluency", hint: "Flow, repair, and holding a line of thought." },
    { name: "Lexical Resource", short: "Vocabulary", hint: "Range and precision of word choice." },
    { name: "Grammatical Range and Accuracy", short: "Grammar", hint: "Sentence variety and accuracy." },
    { name: "Pronunciation", short: "Pronunciation", hint: "Clarity, stress and intonation." },
  ],
};

/** Criterion name for a stored row, where Task 1 and Task 2 read differently. */
export function criterionName(rubric: Rubric, index: number, task?: WritingTask | null): string {
  const criterion = CRITERIA[rubric][index];
  if (rubric === "writing" && index === 0) return task === "task1" ? "Task Achievement" : "Task Response";
  return criterion.name;
}

/** Bands run from 0 to 9 in half steps, stored as 0 to 18 half steps. */
export const HALF_STEPS = Array.from({ length: 19 }, (_, step) => step);

export function bandLabel(halfSteps: number): string {
  return (halfSteps / 2).toFixed(1);
}

export function halfStepsFromBand(value: number): number {
  return Math.round(value * 2);
}

/*
 * Mirrors ielts_private.score_assessment(): mean of the four criteria rounded up
 * to the next half step, so the mark the tutor sees here is the one stored.
 */
export function overallHalfSteps(halfSteps: number[]): number {
  if (halfSteps.length !== 4) throw new Error("Four criteria are required");
  return Math.floor((halfSteps.reduce((sum, step) => sum + step, 0) + 2) / 4);
}

/** Below this many words the stored mark is the floor, not the criteria mean. */
export const SHORT_ANSWER_WORDS = 20;
export const SHORT_ANSWER_HALF_STEPS = 2;

export function storedOverall(halfSteps: number[], wordCount?: number | null): number {
  if (typeof wordCount === "number" && wordCount <= SHORT_ANSWER_WORDS) return SHORT_ANSWER_HALF_STEPS;
  return overallHalfSteps(halfSteps);
}

export function isBlankAnswer(wordCount: number): boolean {
  return wordCount <= SHORT_ANSWER_WORDS;
}

/** "2 hours ago" style, in whole units, for the marking queue. */
export function waitedFor(since: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.round((now - new Date(since).getTime()) / 60_000));
  if (minutes < 2) return "just now";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"}`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"}`;
}
