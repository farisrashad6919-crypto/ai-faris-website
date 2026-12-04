// @vitest-environment node
import { describe, expect, it } from "vitest";

import { practiceBank } from "../practice/bank";
import { buildSet, practiceLevels, progressSummary } from "../practice/select";
import { cefrLevels } from "../types";
import { countWords, promptsFor, starterPrompts } from "./prompts";

describe("countWords", () => {
  it("counts words", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   ")).toBe(0);
    expect(countWords("One two  three\nfour")).toBe(4);
    expect(countWords("well-known idea")).toBe(2);
  });
});

describe("prompts", () => {
  it("gives each track its own Task 1 and shares Task 2", () => {
    const acad1 = promptsFor("task1", "academic").map((p) => p.id);
    const gen1 = promptsFor("task1", "general").map((p) => p.id);
    expect(acad1.every((id) => id.startsWith("starter-t1a"))).toBe(true);
    expect(gen1.every((id) => id.startsWith("starter-t1g"))).toBe(true);
    expect(promptsFor("task2", "academic")).toEqual(promptsFor("task2", "general"));
    expect(starterPrompts.length).toBeGreaterThanOrEqual(8);
  });
});

describe("practice bank", () => {
  it("is well formed", () => {
    const ids = new Set(practiceBank.map((i) => i.id));
    expect(ids.size).toBe(practiceBank.length);
    for (const item of practiceBank) {
      expect(item.options).toHaveLength(4);
      expect(new Set(item.options).size).toBe(4);
      expect(item.answerIndex).toBeGreaterThanOrEqual(0);
      expect(item.answerIndex).toBeLessThan(4);
      expect(item.explanation.length).toBeGreaterThan(10);
    }
  });

  it("has about 10 grammar and lexis items per level and 12 Task 1 drills", () => {
    for (const level of cefrLevels) {
      const n = practiceBank.filter((i) => i.level === level && i.skill !== "task1").length;
      expect(n).toBe(10);
    }
    const t1 = practiceBank.filter((i) => i.skill === "task1");
    expect(t1.filter((i) => i.track === "academic")).toHaveLength(6);
    expect(t1.filter((i) => i.track === "general")).toHaveLength(6);
  });
});

describe("practice sets", () => {
  it("covers one level below to one above the placement estimate", () => {
    expect(practiceLevels("B1")).toEqual(["A2", "B1", "B2"]);
    expect(practiceLevels("A1")).toEqual(["A1", "A2"]);
    expect(practiceLevels("C2")).toEqual(["C1", "C2"]);
    expect(practiceLevels("Pre-A1")).toEqual(["A1", "A2"]);
    expect(practiceLevels(null)).toEqual(["A2", "B1", "B2"]);
  });

  it("filters by level, track and skill", () => {
    const set = buildSet({ placement: "B2", track: "general", skill: "task1", history: [] });
    expect(set.length).toBeGreaterThan(0);
    for (const item of set) {
      expect(item.skill).toBe("task1");
      expect(item.track).toBe("general");
      expect(["B1", "B2", "C1"]).toContain(item.level);
    }
    const mixed = buildSet({ placement: "B1", track: "academic", skill: "mixed", history: [] });
    expect(mixed).toHaveLength(8);
    expect(mixed.every((i) => i.skill !== "task1")).toBe(true);
  });

  it("serves unseen items first, then missed ones, then mastered ones", () => {
    const first = buildSet({ placement: "B1", track: "academic", skill: "grammar", history: [] });
    const history = first.slice(0, 2).map((item, i) => ({
      id: String(i), studentId: "s", itemId: item.id, correct: i === 0, answeredAt: "2026-01-01",
    }));
    const next = buildSet({ placement: "B1", track: "academic", skill: "grammar", history, size: 15 });
    expect(next[next.length - 2].id).toBe(first[1].id); // missed, after all unseen
    expect(next[next.length - 1].id).toBe(first[0].id); // mastered, last
    expect(progressSummary(history)).toEqual({ answered: 2, itemsMastered: 1, itemsAttempted: 2 });
  });
});
