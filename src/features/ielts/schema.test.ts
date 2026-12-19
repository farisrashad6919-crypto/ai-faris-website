import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, test } from "vitest";

import { overallHalfSteps, storedOverall } from "./marking/criteria";

const ids = { a: "10000000-0000-4000-8000-000000000001", b: "10000000-0000-4000-8000-000000000002", tutor: "10000000-0000-4000-8000-000000000003", archived: "10000000-0000-4000-8000-000000000004", c: "10000000-0000-4000-8000-000000000005" };
const request = { a: "20000000-0000-4000-8000-000000000001", b: "20000000-0000-4000-8000-000000000002", c: "20000000-0000-4000-8000-000000000003" };
const words = "A clear answer considers both sides of this question, and gives a specific example before making a final decision about it.";
let db: PGlite;

async function role(role: "anon" | "authenticated" | "none", uid = "") {
  await db.exec(role === "none" ? "reset role;" : `set role ${role};`);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid]);
}
async function write(id: string, answer: string) {
  return (await db.query("select public.ielts_submit_writing($1, 'task2', 'demo', 'Demo question', $2, 100) as id", [id, answer])).rows;
}
async function addMark(student: string, writing: string, reason = "First") {
  return (await db.query(`insert into ielts_assessments
    (student_id, writing_id, rubric, criterion_1, criterion_2, criterion_3, criterion_4, reason_1, reason_2, reason_3, reason_4)
    values ($1, $2, 'writing', 12, 12, 13, 13, $3, 'Second', 'Third', 'Fourth') returning band_half_steps`, [student, writing, reason])).rows;
}

beforeAll(async () => {
  db = await PGlite.create();
  await db.exec(`create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to public;`);
  await db.exec(readFileSync("supabase/migrations/202612170001_ielts_portal.sql", "utf8"));
  await db.exec(readFileSync("supabase/migrations/202612190001_ielts_marking.sql", "utf8"));
  for (const id of Object.values(ids)) await db.query("insert into auth.users values ($1)", [id]);
  await db.query("insert into ielts_private.tutors values ($1)", [ids.tutor]);
  await db.query(`insert into ielts_students (account_id, display_name, track, archived_at) values
    ($1, 'Student A', 'academic', null), ($2, 'Student B', 'general', null), ($3, 'Archived', 'academic', now()), ($4, 'Student C', 'academic', null)`, [ids.a, ids.b, ids.archived, ids.c]);
}, 30_000);

afterAll(async () => { await db?.close(); });

test("isolates students, retries writing safely, and shows only released scores", async () => {
  await role("anon");
  await expect(db.query("select * from ielts_students")).rejects.toThrow(/permission denied/);
  await expect(write(request.a, words)).rejects.toThrow(/permission denied/);

  await role("authenticated", ids.a);
  expect((await db.query("select account_id from ielts_students")).rows).toEqual([{ account_id: ids.a }]);
  await expect(db.query("update ielts_students set track = 'general'")).rejects.toThrow(/permission denied/);
  expect((await db.query("update ielts_students set target_half_steps = 14 returning target_half_steps")).rows).toEqual([{ target_half_steps: 14 }]);
  expect(await write(request.a, words)).toEqual([{ id: request.a }]);
  expect(await write(request.a, words)).toEqual([{ id: request.a }]);
  await expect(write(request.a, "Changed answer")).rejects.toThrow(/request conflict/i);
  await expect(db.query("update ielts_writing set body = 'edited'")).rejects.toThrow(/permission denied/);
  await expect(db.query("insert into ielts_assessments (student_id, rubric) values ($1,'speaking')", [ids.a])).rejects.toThrow(/row-level security/);

  await role("authenticated", ids.b);
  expect((await db.query("select id from ielts_writing")).rows).toEqual([]);
  await expect(write(request.a, words)).rejects.toThrow(/request conflict/i);
  expect(await write(request.b, "Short answer")).toEqual([{ id: request.b }]);

  await role("authenticated", ids.archived);
  expect((await db.query("select * from ielts_students")).rows).toEqual([]);
  await expect(write(request.a, words)).rejects.toThrow(/not enrolled/i);

  await role("authenticated", ids.tutor);
  expect((await db.query("select id from ielts_writing")).rows).toHaveLength(2);
  await expect(addMark(ids.b, request.a)).rejects.toThrow(/foreign key/);
  expect(await addMark(ids.a, request.a)).toEqual([{ band_half_steps: 13 }]);
  expect(await addMark(ids.b, request.b)).toEqual([{ band_half_steps: 2 }]);

  await role("authenticated", ids.a);
  expect((await db.query("select * from ielts_assessments")).rows).toEqual([]);
  await role("authenticated", ids.tutor);
  await db.query("update ielts_assessments set published_at = now()");
  await role("authenticated", ids.a);
  expect((await db.query("select student_id, band_half_steps, reason_1 from ielts_assessments")).rows).toEqual([{ student_id: ids.a, band_half_steps: 13, reason_1: "First" }]);
}, 30_000);

test("the tutor sees the queue, releases a mark, and a correction is kept", async () => {
  await role("authenticated", ids.c);
  expect(await write(request.c, words)).toEqual([{ id: request.c }]);

  await role("authenticated", ids.a);
  expect((await db.query("select * from public.ielts_tutor_queue()")).rows).toEqual([]);
  expect((await db.query("select public.ielts_is_tutor() as tutor")).rows).toEqual([{ tutor: false }]);

  await role("authenticated", ids.tutor);
  expect((await db.query("select public.ielts_is_tutor() as tutor")).rows).toEqual([{ tutor: true }]);
  expect((await db.query("select writing_id, display_name, has_draft from public.ielts_tutor_queue()")).rows)
    .toEqual([{ writing_id: request.c, display_name: "Student C", has_draft: false }]);

  // A draft is visible to the tutor and invisible to the student until it is released.
  await db.query(`insert into ielts_assessments
    (student_id, writing_id, rubric, criterion_1, criterion_2, criterion_3, criterion_4, reason_1, reason_2, reason_3, reason_4)
    values ($1, $2, 'writing', 6, 7, 8, 9, 'Task reason', 'Coherence reason', 'Vocabulary reason', 'Grammar reason')`, [ids.c, request.c]);
  expect((await db.query("select has_draft from public.ielts_tutor_queue()")).rows).toEqual([{ has_draft: true }]);

  await role("authenticated", ids.c);
  expect((await db.query("select * from ielts_assessments")).rows).toEqual([]);
  await db.query("update ielts_assessments set reason_1 = 'Mine now'");

  await role("authenticated", ids.tutor);
  expect((await db.query("select reason_1 from ielts_assessments where writing_id = $1", [request.c])).rows).toEqual([{ reason_1: "Task reason" }]);
  expect((await db.query("update ielts_assessments set published_at = now() where writing_id = $1 returning band_half_steps", [request.c])).rows).toEqual([{ band_half_steps: 8 }]);
  expect((await db.query("select * from public.ielts_tutor_queue()")).rows).toEqual([]);

  // Correcting a released mark keeps the previous values and dates the correction.
  expect((await db.query("update ielts_assessments set criterion_4 = 13, reason_4 = 'Grammar reason, revised' where writing_id = $1 returning band_half_steps, revised_at", [request.c])).rows)
    .toEqual([{ band_half_steps: 9, revised_at: expect.any(Date) }]);
  await role("none");
  const revisions = (await db.query<{ previous: Record<string, unknown>; current: Record<string, unknown>; revised_by: string }>(
    "select previous, current, revised_by from ielts_private.mark_revisions")).rows;
  await role("authenticated", ids.tutor);
  expect(revisions).toHaveLength(1);
  expect(revisions[0].previous.criterion_4).toBe(9);
  expect(revisions[0].previous.band_half_steps).toBe(8);
  expect(revisions[0].current.criterion_4).toBe(13);
  expect(revisions[0].current.band_half_steps).toBe(9);
  expect(revisions[0].revised_by).toBe(ids.tutor);

  await role("authenticated", ids.c);
  expect((await db.query("select band_half_steps, criterion_4, reason_4, revised_at is not null as revised from ielts_assessments")).rows)
    .toEqual([{ band_half_steps: 9, criterion_4: 13, reason_4: "Grammar reason, revised", revised: true }]);
  expect((await db.query("update ielts_assessments set criterion_4 = 4 returning id")).rows).toEqual([]);
  expect((await db.query("select criterion_4 from ielts_assessments")).rows).toEqual([{ criterion_4: 13 }]);
}, 30_000);

test("the app's band arithmetic matches the stored formula", async () => {
  const combos = [[0, 0, 0, 0], [18, 18, 18, 18], [12, 12, 13, 13], [13, 13, 13, 12], [6, 7, 8, 9], [1, 2, 3, 4], [15, 14, 15, 14], [9, 9, 9, 10]];
  for (const combo of combos) {
    const stored = (await db.query<{ band: number }>("select (($1::int + $2::int + $3::int + $4::int + 2) / 4)::int as band", combo)).rows[0].band;
    expect(overallHalfSteps(combo)).toBe(stored);
    expect(storedOverall(combo)).toBe(stored);
  }
  expect(storedOverall([18, 18, 18, 18], 12)).toBe(2);
  expect(storedOverall([18, 18, 18, 18], 21)).toBe(18);
});
