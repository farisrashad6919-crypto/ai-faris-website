// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));

import { makeSessionValue, passwordMatches, sessionValueIsValid } from "./auth";
import { itemBank } from "./placement/bank";
import { answerPlacementAction, startPlacementAction, type PlacementStep } from "./placement/actions";
import { answerPracticeAction, saveDraftAction, submitWritingAction, toggleLinkAction } from "./student-actions";
import { getStore, setStoreForTests } from "./store";
import { createMemoryStore } from "./store/memory";
import { getPracticeItem } from "./practice/bank";

beforeEach(() => {
  setStoreForTests(createMemoryStore());
  vi.stubEnv("ADMIN_PASSWORD", "correct horse battery");
  vi.stubEnv("ADMIN_SESSION_SECRET", "test-secret");
});

describe("admin session", () => {
  it("accepts the right password only", () => {
    expect(passwordMatches("correct horse battery")).toBe(true);
    expect(passwordMatches("correct horse batter")).toBe(false);
    expect(passwordMatches("")).toBe(false);
  });
  it("validates signed, unexpired cookies only", () => {
    const v = makeSessionValue();
    expect(sessionValueIsValid(v)).toBe(true);
    expect(sessionValueIsValid(undefined)).toBe(false);
    expect(sessionValueIsValid(`${v}x`)).toBe(false);
    expect(sessionValueIsValid(`${Date.now() + 1e9}.${v.split(".")[1]}`)).toBe(false);
    expect(sessionValueIsValid(makeSessionValue(Date.now() - 8 * 86_400_000))).toBe(false);
  });
});

async function playToEnd(studentToken?: string, correctUpTo = 99) {
  let step: PlacementStep = await startPlacementAction();
  let n = 0;
  const seen: unknown[] = [];
  while (step.status === "question") {
    seen.push(step.question);
    const item = itemBank.find((i) => i.id === (step as { question: { id: string } }).question.id)!;
    const pick = n < correctUpTo ? item.answerIndex : (item.answerIndex + 1) % 4;
    n++;
    step = await answerPlacementAction((step as { state: string }).state, item.id, pick, 9000, studentToken);
  }
  return { step, seen };
}

describe("placement actions", () => {
  it("never sends level, tag or answer to the browser", async () => {
    const start = await startPlacementAction();
    expect(start.status).toBe("question");
    if (start.status !== "question") return;
    expect(Object.keys(start.question).sort()).toEqual(["id", "number", "options", "stem"]);
    expect(JSON.stringify(start)).not.toMatch(/answerIndex|"level"|"tag"/);
  });

  it("public run returns a result and saves nothing", async () => {
    const { step } = await playToEnd(undefined, 99);
    expect(step).toMatchObject({ status: "done", saved: false });
    if (step.status === "done") expect(step.result.level).toBe("C2");
  });

  it("through a private link it saves the attempt and the student's level", async () => {
    const store = getStore();
    const student = await store.createStudent({ name: "QA Student", track: "academic" });
    const { step } = await playToEnd(student.token, 4); // 4 right then wrong
    expect(step.status).toBe("done");
    if (step.status !== "done") return;
    expect(step.saved).toBe(true);
    const after = await store.getStudent(student.id);
    expect(after?.placementLevel).toBe(step.result.level);
    expect(await store.listAttempts(student.id)).toHaveLength(1);
  });

  it("rejects tampered or mismatched state", async () => {
    const start = await startPlacementAction();
    if (start.status !== "question") throw new Error("no question");
    expect((await answerPlacementAction("junk", start.question.id, 0, 1000)).status).toBe("error");
    expect((await answerPlacementAction(start.state, "C2-01", 0, 1000)).status).toBe("error");
    expect((await answerPlacementAction(start.state, start.question.id, 9, 1000)).status).toBe("error");
  });

  it("the server clock stops a browser claiming an impossibly fast answer", async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date("2026-01-01T00:00:00Z"));
      let step: PlacementStep = await startPlacementAction();
      for (let i = 0; i < 3; i++) {
        if (step.status !== "question") throw new Error("ended early");
        const { question, state } = step;
        const item = itemBank.find((x) => x.id === question.id)!;
        vi.advanceTimersByTime(15000); // really took 15 seconds
        step = await answerPlacementAction(state, item.id, item.answerIndex, 100); // browser claims 0.1s
      }
      // Not fast-tracked: next item is still A1 (4th A1 item), not B1.
      if (step.status !== "question") throw new Error("ended");
      expect(step.question.id).toBe("A1-04");
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("student actions", () => {
  it("only work with a live token", async () => {
    const store = getStore();
    const s = await store.createStudent({ name: "QA", track: "general" });
    const payload = { task: "task2" as const, promptId: null, promptTitle: "x", promptText: "y", body: "word ".repeat(30), secondsUsed: 5, timerMinutes: 40, overTime: false };
    expect((await saveDraftAction("nope-nope-nope-nope-nope-nope", payload)).ok).toBe(false);
    expect((await saveDraftAction(s.token, payload)).ok).toBe(true);
    const sub = await submitWritingAction(s.token, payload);
    expect(sub.ok).toBe(true);
    expect((await store.listQueue())[0]).toMatchObject({ studentName: "QA", wordCount: 30 });
    // rotate: the old link is dead
    await store.rotateToken(s.id);
    expect((await saveDraftAction(s.token, payload)).ok).toBe(false);
  });

  it("refuses tiny submissions and out-of-range input", async () => {
    const s = await getStore().createStudent({ name: "QA", track: "general" });
    const base = { task: "task1" as const, promptId: null, promptTitle: "", promptText: "", body: "too short", secondsUsed: 1, timerMinutes: 20, overTime: false };
    expect((await submitWritingAction(s.token, base)).ok).toBe(false);
    expect((await saveDraftAction(s.token, { ...base, timerMinutes: 7 })).ok).toBe(false);
  });

  it("link ticks only apply to links assigned to the student", async () => {
    const store = getStore();
    const a = await store.createStudent({ name: "A", track: "academic" });
    const b = await store.createStudent({ name: "B", track: "academic" });
    const forB = await store.createLink({ url: "https://example.com", title: "B only", note: "", studentId: b.id, dueDate: null });
    expect((await toggleLinkAction(a.token, forB.id, true)).ok).toBe(false);
    expect((await toggleLinkAction(b.token, forB.id, true)).ok).toBe(true);
    expect(await store.listLinkDone(a.id)).toEqual([]);
  });

  it("practice answers are checked on the server and recorded", async () => {
    const store = getStore();
    const s = await store.createStudent({ name: "QA", track: "academic" });
    const item = getPracticeItem("g-b1-01")!;
    const right = await answerPracticeAction(s.token, item.id, item.answerIndex);
    const wrong = await answerPracticeAction(s.token, item.id, (item.answerIndex + 1) % 4);
    expect(right).toMatchObject({ ok: true, correct: true });
    expect(wrong).toMatchObject({ ok: true, correct: false });
    expect(await store.listDrill(s.id)).toHaveLength(2);
    expect((await answerPracticeAction(s.token, "missing", 0)).ok).toBe(false);
    expect((await answerPracticeAction(s.token, item.id, 9)).ok).toBe(false);
  });
});
