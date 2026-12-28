import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';

const db = await PGlite.create();
try {
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;`);
  await db.exec(readFileSync('supabase/migrations/202612170001_ielts_portal.sql', 'utf8'));
  await db.exec(`insert into auth.users select gen_random_uuid() from generate_series(1,100);
    insert into ielts_students (account_id, display_name, track, target_half_steps, exam_date)
      select id, 'Sample learner', 'academic', 14, '2027-01-15' from auth.users;
    create function pg_temp.sample_text(seed text, n int) returns text language sql immutable as $$
      select string_agg(chr(97 + (('x'||substr(md5(seed||i),1,2))::bit(8)::int)%26)
        || substr(md5(seed||i),3,4 + i % 4),' ' order by i) from generate_series(1,n) i;
    $$;
    insert into ielts_writing (student_id, task, track, prompt_key, prompt_text, body, seconds_used, submitted_at)
      select account_id, case when i%2=0 then 'task1'::ielts_task else 'task2'::ielts_task end, 'academic', 'sample',
      pg_temp.sample_text('prompt' || i%10,50),pg_temp.sample_text(account_id::text || i,case when i%2=0 then 200 else 300 end),1000,
      now() - (i * interval '3 days') from ielts_students cross join generate_series(1,80) i;
    insert into ielts_assessments (student_id, writing_id, rubric, assessed_at, published_at, criterion_1, criterion_2, criterion_3, criterion_4, reason_1, reason_2, reason_3, reason_4)
      select student_id,id,'writing',submitted_at,submitted_at,12,13,13,14,pg_temp.sample_text(id::text || 'first',28),
      pg_temp.sample_text(id::text || 'second',28),pg_temp.sample_text(id::text || 'third',28),pg_temp.sample_text(id::text || 'fourth',28) from ielts_writing;
    insert into ielts_practice (student_id, exercise_key, skill, earned, possible, attempted_at)
      select account_id,'exercise-'||i,'grammar', i % 8, 8, now() - (i * interval '1 day') from ielts_students cross join generate_series(1,160) i;`);
  const { rows } = await db.query(`select relname, pg_total_relation_size(c.oid)::int as bytes
    from pg_class c join pg_namespace n on c.relnamespace=n.oid
    where relkind='r' and ((n.nspname='public' and relname like 'ielts_%') or (n.nspname='auth' and relname='users')) order by relname;`);
  const perStudent = rows.reduce((sum, row) => sum + row.bytes, 0) / 100;
  console.table(rows);
  console.log(`${Math.ceil(perStudent)} bytes per retained student-year; approximately ${Math.floor(400_000_000 / perStudent)} at the 400 MB planning line or ${Math.floor(500_000_000 / perStudent)} at 500 MB with no platform overhead.`);
} finally {
  await db.close();
}
