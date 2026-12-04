// @vitest-environment node
import { describe, expect, it } from "vitest";

import { cefrLevels } from "../types";
import { itemBank, itemsForLevel } from "./bank";
import { openState, sealState } from "./crypto";
import { applyAnswer, getResult, initialState, isDone, nextItemId, type EngineState } from "./engine";

const SLOW = 12000;
const FAST = 2000;

/** Plays the test: `plan` says, per level, how many answers are correct (in order), plus answer speed. */
function play(plan: Partial<Record<string, { right: number; ms?: number }>>, start: EngineState = initialState()) {
  let state = start;
  let guard = 0;
  while (!isDone(state) && guard++ < 100) {
    const id = nextItemId(state)!;
    const item = itemBank.find((i) => i.id === id)!;
    const run = state.runs.find((r) => r.outcome === "open")!;
    const spec = plan[item.level] ?? { right: 0 };
    const index = run.answers.length;
    const correct = index < spec.right;
    const pick = correct ? item.answerIndex : (item.answerIndex + 1) % 4;
    state = applyAnswer(state, id, pick, spec.ms ?? SLOW);
  }
  return state;
}

describe("item bank", () => {
  it("has 8 well-formed items per CEFR level", () => {
    expect(itemBank).toHaveLength(48);
    const ids = new Set(itemBank.map((i) => i.id));
    expect(ids.size).toBe(48);
    for (const level of cefrLevels) {
      expect(itemBank.filter((i) => i.level === level)).toHaveLength(8);
      expect(itemsForLevel(level)).toHaveLength(5);
    }
    for (const item of itemBank) {
      expect(item.options).toHaveLength(4);
      expect(item.answerIndex).toBeGreaterThanOrEqual(0);
      expect(item.answerIndex).toBeLessThan(4);
      expect(item.stem).toContain("___");
    }
  });
});

describe("adaptive engine", () => {
  it("starts at A1 with the first item", () => {
    expect(nextItemId(initialState())).toBe(itemsForLevel("A1")[0].id);
  });

  it("passes a level at 4 correct and climbs", () => {
    const state = play({ A1: { right: 4 }, A2: { right: 0 } });
    expect(getResult(state).level).toBe("A1");
    expect(getResult(state).breakdown.map((b) => [b.level, b.outcome])).toEqual([
      ["A1", "passed"],
      ["A2", "failed"],
    ]);
  });

  it("tolerates one miss but fails at 3 wrong", () => {
    // right,right,wrong,right,right -> pass; engine stops after 4 correct.
    let state = initialState();
    const answers = [true, true, false, true, true];
    for (const ok of answers) {
      const id = nextItemId(state)!;
      const item = itemBank.find((i) => i.id === id)!;
      state = applyAnswer(state, id, ok ? item.answerIndex : (item.answerIndex + 1) % 4, SLOW);
    }
    expect(state.runs[0].outcome).toBe("passed");
    expect(state.runs[0].answers).toHaveLength(5);
    // three wrong in a row at A1 ends the test with Pre-A1.
    const failed = play({ A1: { right: 0 } });
    expect(isDone(failed)).toBe(true);
    expect(failed.runs[0].answers).toHaveLength(3);
    expect(getResult(failed).level).toBe("Pre-A1");
  });

  it("fast-tracks A1 when the first three are right and under 7 seconds, skipping A2", () => {
    let state = initialState();
    for (let i = 0; i < 3; i++) {
      const id = nextItemId(state)!;
      state = applyAnswer(state, id, itemBank.find((x) => x.id === id)!.answerIndex, FAST);
    }
    expect(state.runs[0].outcome).toBe("fast-tracked");
    expect(state.skipped).toEqual(["A2"]);
    expect(nextItemId(state)).toBe(itemsForLevel("B1")[0].id);
  });

  it("does not fast-track when one answer is slow", () => {
    let state = initialState();
    const times = [FAST, 7000, FAST];
    for (const ms of times) {
      const id = nextItemId(state)!;
      state = applyAnswer(state, id, itemBank.find((x) => x.id === id)!.answerIndex, ms);
    }
    expect(state.runs[0].outcome).toBe("open");
    expect(nextItemId(state)).toBe(itemsForLevel("A1")[3].id);
  });

  it("never fast-tracks from B2 upward", () => {
    const state = play({ A1: { right: 4 }, A2: { right: 4 }, B1: { right: 4 }, B2: { right: 3, ms: FAST } , });
    const b2 = state.runs.find((r) => r.level === "B2")!;
    expect(b2.outcome).not.toBe("fast-tracked");
    expect(b2.answers.length).toBeGreaterThan(3);
  });

  it("steps back to the highest skipped level when the next level fails, and that ends the test", () => {
    // A1 fast-tracked (A2 skipped), B1 failed -> step back to A2, A2 passes -> estimate A2.
    const fastA1 = { right: 3, ms: FAST };
    const state = play({ A1: fastA1, B1: { right: 0 }, A2: { right: 4 } });
    const result = getResult(state);
    expect(result.level).toBe("A2");
    expect(state.runs.map((r) => `${r.level}:${r.outcome}`)).toEqual([
      "A1:fast-tracked",
      "A2:skipped",
      "B1:failed",
      "A2:passed",
    ]);
    expect(isDone(state)).toBe(true);
  });

  it("estimate stays at the fast-tracked level when the step-back level fails", () => {
    const state = play({ A1: { right: 3, ms: FAST }, B1: { right: 0 }, A2: { right: 0 } });
    expect(getResult(state).level).toBe("A1");
    expect(isDone(state)).toBe(true);
  });

  it("a skipped level counts as passed when the climb passes the level above it", () => {
    const state = play({ A1: { right: 3, ms: FAST }, B1: { right: 4 }, B2: { right: 0 } });
    expect(getResult(state).level).toBe("B1");
    expect(getResult(state).breakdown.find((b) => b.level === "A2")?.outcome).toContain("skipped");
  });

  it("two fast-tracks in a row: a failed climb and failed step-back leaves the estimate at the last fast-tracked level", () => {
    // A1 fast (A2 skipped), B1 fast (B2 skipped), C1 failed -> step back to B2, B2 failed.
    const state = play({ A1: { right: 3, ms: FAST }, B1: { right: 3, ms: FAST }, C1: { right: 0 }, B2: { right: 0 } });
    expect(isDone(state)).toBe(true);
    expect(getResult(state).level).toBe("B1");
    expect(getResult(state).breakdown.map((b) => `${b.level}:${b.outcome}`)).toEqual([
      "A1:fast-tracked", "A2:skipped (fast-track)", "B1:fast-tracked", "B2:failed", "C1:failed",
    ]);
  });

  it("ends when C2 is passed", () => {
    const plan = Object.fromEntries(cefrLevels.map((l) => [l, { right: 4 }]));
    const state = play(plan);
    expect(isDone(state)).toBe(true);
    expect(getResult(state).level).toBe("C2");
  });

  it("rejects an answer for the wrong item", () => {
    expect(() => applyAnswer(initialState(), "C2-01", 0, 1000)).toThrow();
  });
});

describe("sealed state", () => {
  it("round-trips and rejects tampering", () => {
    const sealed = sealState({ state: initialState(), servedAt: 1234 });
    expect(openState(sealed)?.servedAt).toBe(1234);
    expect(sealed).not.toContain("A1");
    const flipped = sealed.slice(0, -2) + (sealed.endsWith("AA") ? "BB" : "AA");
    expect(openState(flipped)).toBeNull();
    expect(openState("garbage")).toBeNull();
  });
});
