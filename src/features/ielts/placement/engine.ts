import { cefrLevels, type CefrLevel } from "../types";
import { findItem, itemsForLevel } from "./bank";

/**
 * Adaptive placement engine. Pure functions, no I/O.
 *
 * Rules (from the deployed test, see item-bank.json "adaptiveRules"):
 * - Start at A1. Each level uses its first 5 items, in order.
 * - Pass a level at 4 correct. Fail it at 3 wrong (or 5 items with fewer than 4 correct).
 * - Fast-track at A1, A2 or B1 only: first 3 answers all correct and each under 7 seconds. The level passes at
 *   once and the next level is skipped.
 * - When a level is failed and a lower level was skipped, step back to the highest skipped level and test it.
 *   That confirmation ends the test.
 * - The test ends when a level is failed with no unconfirmed skipped level below it, or when C2 is passed.
 * - The estimate is the highest level passed with no failed level below it.
 */

export const FAST_TRACK_MS = 7000;
export const PASS_AT = 4;
export const FAIL_AT_WRONG = 3;
const FAST_TRACK_LEVELS: CefrLevel[] = ["A1", "A2", "B1"];

export type Outcome = "open" | "passed" | "failed" | "fast-tracked" | "skipped";

export type Answer = { id: string; correct: boolean; ms: number };

export type LevelRun = { level: CefrLevel; outcome: Outcome; answers: Answer[] };

export type EngineState = {
  runs: LevelRun[];
  /** Levels skipped by a fast-track and not yet confirmed. */
  skipped: CefrLevel[];
  phase: "climb" | "confirm" | "done";
};

export type PlacementResult = {
  level: string; // "Pre-A1" or a CEFR level
  breakdown: { level: string; asked: number; correct: number; outcome: string }[];
};

export function initialState(): EngineState {
  return { runs: [{ level: "A1", outcome: "open", answers: [] }], skipped: [], phase: "climb" };
}

export function isDone(state: EngineState) {
  return state.phase === "done";
}

function openRun(state: EngineState): LevelRun | undefined {
  return state.runs.find((run) => run.outcome === "open");
}

/** The next item to show, or null when the test is finished. */
export function nextItemId(state: EngineState): string | null {
  const run = openRun(state);
  if (!run || state.phase === "done") return null;
  const items = itemsForLevel(run.level);
  return items[run.answers.length]?.id ?? null;
}

export function questionNumber(state: EngineState): number {
  return state.runs.reduce((total, run) => total + run.answers.length, 0) + 1;
}

const levelAfter = (level: CefrLevel, steps = 1): CefrLevel | null => cefrLevels[cefrLevels.indexOf(level) + steps] ?? null;

function startRun(state: EngineState, level: CefrLevel | null): EngineState {
  if (!level || itemsForLevel(level).length === 0) return { ...state, phase: "done" };
  return { ...state, runs: [...state.runs, { level, outcome: "open", answers: [] }] };
}

function finishFailedLevel(state: EngineState): EngineState {
  if (state.phase === "confirm" || state.skipped.length === 0) return { ...state, phase: "done" };
  const stepBack = state.skipped[state.skipped.length - 1];
  const next = startRun({ ...state, phase: "confirm" }, stepBack);
  return { ...next, skipped: state.skipped.filter((level) => level !== stepBack) };
}

/** Records one answer and moves the test on. Returns a new state. Throws if the item is not the expected one. */
export function applyAnswer(state: EngineState, itemId: string, optionIndex: number, ms: number): EngineState {
  const expected = nextItemId(state);
  if (!expected || expected !== itemId) throw new Error("Unexpected item.");
  const item = findItem(itemId);
  if (!item) throw new Error("Unknown item.");

  const run = openRun(state)!;
  const answer: Answer = { id: itemId, correct: optionIndex === item.answerIndex, ms: Math.max(0, Math.round(ms)) };
  const answers = [...run.answers, answer];
  const correct = answers.filter((a) => a.correct).length;
  const wrong = answers.length - correct;
  const levelItems = itemsForLevel(run.level).length;

  let next: EngineState = {
    ...state,
    runs: state.runs.map((r) => (r === run ? { ...r, answers } : r)),
  };
  const setOutcome = (outcome: Outcome) => {
    next = { ...next, runs: next.runs.map((r) => (r.level === run.level && r.outcome === "open" ? { ...r, outcome } : r)) };
  };

  const fastTrack =
    state.phase === "climb" &&
    FAST_TRACK_LEVELS.includes(run.level) &&
    answers.length === 3 &&
    answers.every((a) => a.correct && a.ms < FAST_TRACK_MS) &&
    levelAfter(run.level, 2) !== null;

  if (fastTrack) {
    setOutcome("fast-tracked");
    const skippedLevel = levelAfter(run.level)!;
    next = {
      ...next,
      skipped: [...next.skipped, skippedLevel],
      runs: [...next.runs, { level: skippedLevel, outcome: "skipped", answers: [] }],
    };
    return startRun(next, levelAfter(run.level, 2));
  }

  if (correct >= PASS_AT) {
    setOutcome("passed");
    if (state.phase === "confirm") return { ...next, phase: "done" };
    // A normal pass above a skipped level confirms it.
    next = { ...next, skipped: [] };
    return startRun(next, levelAfter(run.level));
  }

  if (wrong >= FAIL_AT_WRONG || answers.length >= Math.min(5, levelItems)) {
    setOutcome("failed");
    return finishFailedLevel(next);
  }

  return next;
}

export function getResult(state: EngineState): PlacementResult {
  // A level that was tested counts by its own result. A level that was skipped by a fast-track and never tested
  // is not a failure, so it counts as passed: the student answered the level above it. The tested run replaces
  // the skipped record when the test steps back.
  const byLevel = new Map<CefrLevel, LevelRun>();
  for (const run of state.runs) {
    const existing = byLevel.get(run.level);
    if (!existing || existing.outcome === "skipped") byLevel.set(run.level, run);
  }

  let estimate: string = "Pre-A1";
  for (const level of cefrLevels) {
    const run = byLevel.get(level);
    if (!run) break;
    if (run.outcome !== "passed" && run.outcome !== "fast-tracked" && run.outcome !== "skipped") break;
    estimate = level;
  }

  const breakdown = cefrLevels
    .filter((level) => byLevel.has(level))
    .map((level) => {
      const run = byLevel.get(level)!;
      const asked = run.answers.length;
      const correct = run.answers.filter((a) => a.correct).length;
      const outcome = run.outcome === "skipped" ? "skipped (fast-track)" : run.outcome;
      return { level, asked, correct, outcome };
    });

  return { level: estimate, breakdown };
}
