// @vitest-environment node
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { createMemoryStore } from "./memory";
import { createPostgresStore } from "./postgres";
import type { IeltsStore } from "./types";

async function pgStore(): Promise<IeltsStore> {
  const db = new PGlite();
  const schema = readFileSync(path.join(process.cwd(), "db/ielts/001_init.sql"), "utf8");
  await db.exec(schema);
  // Run the schema twice to prove it is idempotent.
  await db.exec(schema);
  return createPostgresStore(async (text, params) => (await db.query(text, params as unknown[])).rows as never);
}

const implementations: [string, () => Promise<IeltsStore>][] = [
  ["memory store", async () => createMemoryStore()],
  ["postgres store (SQL run on PGlite)", pgStore],
];

describe.each(implementations)("%s", (_name, make) => {
  it("students: create, find by token, update, rotate, archive", async () => {
    const s = await make();
    const a = await s.createStudent({ name: "Aya", track: "academic", targetBand: 7, examDate: "2027-02-14" });
    expect(a.token.length).toBeGreaterThanOrEqual(30);
    expect(a.targetBand).toBe(7);
    expect(a.examDate).toBe("2027-02-14");
    expect((await s.getStudentByToken(a.token))?.id).toBe(a.id);
    expect(await s.getStudentByToken("nope")).toBeNull();

    const updated = await s.updateStudent(a.id, { name: "Aya K", targetBand: 6.5, notes: "Weak on Task 1" });
    expect(updated).toMatchObject({ name: "Aya K", targetBand: 6.5, track: "academic" });

    const rotated = await s.rotateToken(a.id);
    expect(rotated?.token).not.toBe(a.token);
    expect(await s.getStudentByToken(a.token)).toBeNull();
    expect((await s.getStudentByToken(rotated!.token))?.id).toBe(a.id);

    await s.updateStudent(a.id, { archived: true });
    expect(await s.getStudentByToken(rotated!.token)).toBeNull();
  });

  it("links: assign to one student or all, and track completion", async () => {
    const s = await make();
    const a = await s.createStudent({ name: "A", track: "academic" });
    const b = await s.createStudent({ name: "B", track: "general" });
    const all = await s.createLink({ url: "https://example.com/all", title: "All", note: "", studentId: null, dueDate: null });
    const onlyA = await s.createLink({ url: "https://example.com/a", title: "A", note: "n", studentId: a.id, dueDate: "2027-01-05" });
    expect((await s.listLinksForStudent(a.id)).map((l) => l.id).sort()).toEqual([all.id, onlyA.id].sort());
    expect((await s.listLinksForStudent(b.id)).map((l) => l.id)).toEqual([all.id]);
    expect(onlyA.dueDate).toBe("2027-01-05");

    await s.setLinkDone(a.id, all.id, true);
    await s.setLinkDone(a.id, all.id, true);
    expect(await s.listLinkDone(a.id)).toEqual([all.id]);
    expect(await s.listLinkDone(b.id)).toEqual([]);
    await s.setLinkDone(a.id, all.id, false);
    expect(await s.listLinkDone(a.id)).toEqual([]);
  });

  it("writing: draft autosave, submit, mark, return", async () => {
    const s = await make();
    const st = await s.createStudent({ name: "A", track: "general" });
    const base = {
      studentId: st.id, task: "task2" as const, promptId: null, promptTitle: "Remote work",
      promptText: "Discuss.", body: "Hello", wordCount: 1, secondsUsed: 10, timerMinutes: 40, overTime: false,
    };
    const d1 = await s.saveDraft(base);
    const d2 = await s.saveDraft({ ...base, body: "Hello world", wordCount: 2 });
    expect(d2.id).toBe(d1.id);
    expect((await s.getDraft(st.id, "task2"))?.body).toBe("Hello world");
    expect(await s.getDraft(st.id, "task1")).toBeNull();

    const { studentId: _omit, ...rest } = base;
    void _omit;
    expect(await s.submitDraft("someone-else", d1.id, rest)).toBeNull();
    const sub = await s.submitDraft(st.id, d1.id, { ...rest, body: "Final text", wordCount: 2, overTime: true });
    expect(sub).toMatchObject({ status: "submitted", body: "Final text", overTime: true });
    expect(await s.getDraft(st.id, "task2")).toBeNull();

    const queue = await s.listQueue();
    expect(queue).toHaveLength(1);
    expect(queue[0]).toMatchObject({ studentName: "A", track: "general" });

    const fb = {
      submissionId: sub!.id, taskScore: 6.5, coherenceScore: 6, lexicalScore: 6, grammarScore: 5.5,
      taskComment: "t", coherenceComment: "c", lexicalComment: "l", grammarComment: "g",
      comments: "Good start", bandEstimate: 6, tags: ["Articles", "Paragraphing"],
    };
    const saved = await s.saveFeedback(fb, false);
    expect(saved.returnedAt).toBeNull();
    expect((await s.getSubmission(sub!.id))?.status).toBe("submitted");
    const returned = await s.saveFeedback({ ...fb, bandEstimate: 6.5 }, true);
    expect(returned.id).toBe(saved.id);
    expect(returned).toMatchObject({ bandEstimate: 6.5, tags: ["Articles", "Paragraphing"] });
    expect(returned.returnedAt).not.toBeNull();
    expect((await s.getSubmission(sub!.id))?.status).toBe("returned");
    expect(await s.listQueue()).toHaveLength(0);
    expect(await s.listSubmissionsForStudent(st.id)).toHaveLength(1);
  });

  it("placement attempts, drill progress, prompts and contact messages", async () => {
    const s = await make();
    const st = await s.createStudent({ name: "A", track: "academic" });
    const breakdown = [{ level: "A1", asked: 3, correct: 3, outcome: "fast-tracked" }];
    await s.addAttempt({ studentId: st.id, level: "B1", breakdown });
    await s.addAttempt({ studentId: null, level: "A2", breakdown });
    await s.setPlacement(st.id, "B1");
    expect((await s.listAttempts(st.id))[0]).toMatchObject({ level: "B1", breakdown });
    expect(await s.getStudent(st.id)).toMatchObject({ placementLevel: "B1" });

    await s.recordDrill(st.id, "g-b1-01", true);
    await s.recordDrill(st.id, "g-b1-02", false);
    expect((await s.listDrill(st.id)).map((d) => [d.itemId, d.correct])).toEqual([["g-b1-01", true], ["g-b1-02", false]]);

    const p = await s.createPrompt({ task: "task1", track: "academic", title: "Bar chart", text: "Summarise.", imageUrl: null });
    expect((await s.listPrompts())[0]).toMatchObject({ id: p.id, track: "academic" });
    await s.deletePrompt(p.id);
    expect(await s.listPrompts()).toHaveLength(0);

    await s.addContact({ fullName: "Sam", goal: "IELTS" });
    expect((await s.listContacts())[0].payload).toMatchObject({ fullName: "Sam" });

    await s.deleteStudent(st.id);
    expect(await s.getStudent(st.id)).toBeNull();
  });
});
