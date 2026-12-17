import { describe, expect, it, vi } from "vitest";
import { listening } from "./listening";
import { readingByTrack } from "./reading";
import { publicSections, scorePractice } from "./scoring";

vi.mock("./availability", () => ({ hasListeningAudio: () => true }));

const all = [...readingByTrack.academic, ...readingByTrack.general, ...listening];
const solution = (sections: typeof all) => Object.fromEntries(sections.flatMap((section) => section.items.map((item) => [item.id, item.accepted[0]])));

describe("original practice bank", () => {
  it("has 20 questions in each skill/form, unique IDs, and valid answer keys", () => {
    const count = (sections: typeof all) => sections.flatMap((section) => section.items).length;
    expect(count(readingByTrack.academic)).toBe(20);
    expect(count(readingByTrack.general)).toBe(20);
    expect(count(listening)).toBe(20);
    const pool = all.flatMap((section) => section.items);
    expect(new Set(pool.map((item) => item.id)).size).toBe(60);
    for (const item of pool) {
      expect(item.accepted[0]).toBeTruthy();
      expect(item.evidence.length).toBeGreaterThan(15);
      if (item.choices) {
        expect(new Set(item.choices).size).toBe(item.choices.length);
        expect(item.choices).toContain(item.accepted[0]);
      }
    }
  });

  it("never hands unreleased solutions to the browser", () => {
    for (const section of publicSections(all)) for (const item of section.items) {
      expect(Object.keys(item).sort()).toEqual(["choices", "id", "prompt", "type"]);
      expect(item).not.toHaveProperty("accepted");
      expect(item).not.toHaveProperty("evidence");
    }
  });
});

describe("raw-only feedback contract", () => {
  it("reports two separate raw marks with no conversion or aggregate outcome", () => {
    for (const reading of Object.values(readingByTrack)) {
      const sections = [...listening, ...reading];
      const results = scorePractice(sections, solution(sections));
      expect(results.map(({ skill, correct, total, unanswered }) => ({ skill, correct, total, unanswered }))).toEqual([
        { skill: "listening", correct: 20, total: 20, unanswered: 0 },
        { skill: "reading", correct: 20, total: 20, unanswered: 0 },
      ]);
      for (const result of results) {
        expect(Object.keys(result).sort()).toEqual(["correct", "details", "skill", "total", "unanswered", "weakSpots"]);
        expect(result.weakSpots).toEqual([]);
      }
    }
  });

  it("uses only tried questions to name weak spots, and preserves skips", () => {
    const [result] = scorePractice(readingByTrack.academic, { a01: "To show which tree grows fastest", a03: "True", a04: "  " });
    expect(result.correct).toBe(1);
    expect(result.unanswered).toBe(18);
    expect(result.weakSpots).toMatchObject([{ label: "Main ideas", missed: 1, tried: 1 }]);
    expect(result.details[3]?.status).toBe("skipped");
    expect(scorePractice(readingByTrack.academic, {})[0]?.weakSpots).toEqual([]);
  });

  it("accepts explicit variants without loose substring marking", () => {
    const [result] = scorePractice(listening, { l01: " 10:30 AM  ", l05: "THURSDAY", l07: "pond and park" });
    expect(result.details[0]?.status).toBe("correct");
    expect(result.details[4]?.status).toBe("correct");
    expect(result.details[6]?.status).toBe("missed");
  });

  it("rejects a forged track answer or zero attempts on the server", async () => {
    const { markDiagnostic } = await import("./actions");
    expect(await markDiagnostic({ track: "academic", skill: "reading", answers: { g01: "True" } })).toHaveProperty("error");
    expect(await markDiagnostic({ track: "academic", skill: "reading", answers: { a01: " " } })).toHaveProperty("error");
    const output = await markDiagnostic({ track: "academic", skill: "both", answers: { a01: "To explain how a team measured the value of shade", l01: "10:30" } });
    expect(output).toHaveProperty("results.0.correct", 1);
    expect(output).toHaveProperty("results.1.correct", 1);
    expect(output).not.toHaveProperty("band");
    expect(output).not.toHaveProperty("overall");
  });
});
