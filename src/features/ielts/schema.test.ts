import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, test } from "vitest";

const ids = { a: "10000000-0000-4000-8000-000000000001", b: "10000000-0000-4000-8000-000000000002", tutor: "10000000-0000-4000-8000-000000000003", archived: "10000000-0000-4000-8000-000000000004" };
const request = { a: "20000000-0000-4000-8000-000000000001", b: "20000000-0000-4000-8000-000000000002" };
const words = "A clear answer considers both sides of this question, and gives a specific example before making a final decision about it.";
let db: PGlite;

async function role(role: "anon" | "authenticated" | "none", uid = "") {
  await db.exec(role === "none" ? "reset role;" : `set role ${role};`);
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid]);
}
async function write(id: string, answer: string) {
  return (await db.query("select public.ielts_submit_writing($1, 'task2', 'demo', 'Demo question', $2, 100) as id", [id, answer])).rows;
}

beforeAll(async () => {
  db = await PGlite.create();
  await db.exec(`create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to public;`);
  await db.exec(readFileSync("supabase/migrations/202612170001_ielts_portal.sql", "utf8"));
  for (const id of Object.values(ids)) await db.query("insert into auth.users values ($1)", [id]);
  await db.query("insert into ielts_private.tutors values ($1)", [ids.tutor]);
  await db.query(`insert into ielts_students (account_id, display_name, track, archived_at) values
    ($1, 'Student A', 'academic', null), ($2, 'Student B', 'general', null), ($3, 'Archived', 'academic', now())`, [ids.a, ids.b, ids.archived]);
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
  const addMark = (student: string, writing: string) => db.query(`insert into ielts_assessments
    (student_id, writing_id, rubric, criterion_1, criterion_2, criterion_3, criterion_4, reason_1, reason_2, reason_3, reason_4)
    values ($1, $2, 'writing', 12, 12, 13, 13, 'First', 'Second', 'Third', 'Fourth') returning band_half_steps`, [student, writing]);
  await expect(addMark(ids.b, request.a)).rejects.toThrow(/foreign key/);
  expect((await addMark(ids.a, request.a)).rows).toEqual([{ band_half_steps: 13 }]);
  expect((await addMark(ids.b, request.b)).rows).toEqual([{ band_half_steps: 2 }]);

  await role("authenticated", ids.a);
  expect((await db.query("select * from ielts_assessments")).rows).toEqual([]);
  await role("authenticated", ids.tutor);
  await db.query("update ielts_assessments set published_at = now()");
  expect((await db.query("update ielts_assessments set reason_1 = 'Changed' returning id")).rows).toEqual([]);
  await role("authenticated", ids.a);
  expect((await db.query("select student_id, band_half_steps, reason_1 from ielts_assessments")).rows).toEqual([{ student_id: ids.a, band_half_steps: 13, reason_1: "First" }]);
}, 30_000);
