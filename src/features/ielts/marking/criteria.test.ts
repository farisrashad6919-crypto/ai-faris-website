import { describe, expect, it } from "vitest";

import { bandLabel, criterionName, halfStepsFromBand, overallHalfSteps, storedOverall, waitedFor } from "./criteria";

describe("band arithmetic", () => {
  it("rounds the mean of four criteria up to the next half step", () => {
    expect(overallHalfSteps([12, 12, 13, 13])).toBe(13);
    expect(overallHalfSteps([12, 12, 12, 13])).toBe(12);
    expect(overallHalfSteps([12, 12, 12, 12])).toBe(12);
    expect(overallHalfSteps([6, 7, 8, 9])).toBe(8);
    expect(overallHalfSteps([0, 0, 0, 1])).toBe(0);
    expect(overallHalfSteps([0, 0, 0, 2])).toBe(1);
    expect(overallHalfSteps([18, 18, 18, 18])).toBe(18);
  });

  it("never leaves the 0 to 9 range", () => {
    for (let step = 0; step <= 18; step += 1) {
      const value = overallHalfSteps([step, step, step, step]);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(18);
    }
  });

  it("stores an answer under 21 words at the floor", () => {
    expect(storedOverall([18, 18, 18, 18], 12)).toBe(2);
    expect(storedOverall([18, 18, 18, 18], 20)).toBe(2);
    expect(storedOverall([18, 18, 18, 18], 21)).toBe(18);
    expect(storedOverall([12, 12, 12, 12])).toBe(12);
  });

  it("reads bands and half steps both ways", () => {
    expect(bandLabel(0)).toBe("0.0");
    expect(bandLabel(13)).toBe("6.5");
    expect(bandLabel(18)).toBe("9.0");
    expect(halfStepsFromBand(6.5)).toBe(13);
    expect(halfStepsFromBand(7)).toBe(14);
  });
});

describe("criterion names", () => {
  it("names the writing first criterion by task", () => {
    expect(criterionName("writing", 0, "task1")).toBe("Task Achievement");
    expect(criterionName("writing", 0, "task2")).toBe("Task Response");
    expect(criterionName("writing", 1, "task2")).toBe("Coherence and Cohesion");
  });

  it("keeps speaking criteria fixed", () => {
    expect(criterionName("speaking", 0, null)).toBe("Fluency and Coherence");
    expect(criterionName("speaking", 3, null)).toBe("Pronunciation");
  });
});

describe("waiting time", () => {
  const now = new Date("2026-12-19T12:00:00Z").getTime();

  it("reads in whole units", () => {
    expect(waitedFor("2026-12-19T11:59:30Z", now)).toBe("just now");
    expect(waitedFor("2026-12-19T11:30:00Z", now)).toBe("30 min");
    expect(waitedFor("2026-12-19T10:00:00Z", now)).toBe("2 hours");
    expect(waitedFor("2026-12-18T11:00:00Z", now)).toBe("1 day");
    expect(waitedFor("2026-12-16T12:00:00Z", now)).toBe("3 days");
  });
});
