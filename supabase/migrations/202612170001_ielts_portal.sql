-- Apply to a fresh project in source order. No users or service credentials in migrations.
begin;
create schema if not exists ielts_private;
revoke all on schema ielts_private from public;
create type public.ielts_track as enum ('academic', 'general');
create type public.ielts_task as enum ('task1', 'task2');
create type public.ielts_rubric as enum ('writing', 'speaking');
create domain public.ielts_half_steps as smallint check (value between 0 and 18);

create table ielts_private.tutors (account_id uuid primary key references auth.users(id) on delete cascade);
create function ielts_private.is_tutor() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from ielts_private.tutors where account_id = (select auth.uid()));
$$;
revoke all on function ielts_private.is_tutor() from public;
grant usage on schema ielts_private to authenticated;
grant execute on function ielts_private.is_tutor() to authenticated;

create table public.ielts_students (
  account_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 100),
  track public.ielts_track not null,
  target_half_steps public.ielts_half_steps check (target_half_steps > 0),
  exam_date date,
  enrolled_at timestamptz not null default now(),
  archived_at timestamptz
);
create function ielts_private.is_enrolled() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.ielts_students where account_id = (select auth.uid()) and archived_at is null);
$$;
revoke all on function ielts_private.is_enrolled() from public;
grant execute on function ielts_private.is_enrolled() to authenticated;

create table public.ielts_writing (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.ielts_students(account_id) on delete cascade,
  task public.ielts_task not null,
  track public.ielts_track not null,
  prompt_key text not null check (char_length(prompt_key) between 1 and 160),
  prompt_text text not null check (char_length(prompt_text) between 1 and 5000),
  body text not null check (char_length(body) between 1 and 12000),
  word_count integer generated always as (cardinality(regexp_split_to_array(btrim(regexp_replace(body, '[[:space:]]+', ' ', 'g')), ' '))) stored,
  seconds_used integer not null check (seconds_used between 0 and 21600),
  submitted_at timestamptz not null default now(),
  unique (id, student_id),
  check (body ~ '[^[:space:]]')
);
create index ielts_writing_history on public.ielts_writing(student_id, submitted_at desc);

create table public.ielts_assessments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.ielts_students(account_id) on delete cascade,
  writing_id uuid unique,
  rubric public.ielts_rubric not null,
  assessed_at timestamptz not null default now(),
  published_at timestamptz,
  rubric_version text not null default 'ielts-practice-v1' check (char_length(rubric_version) between 1 and 64),
  criterion_1 public.ielts_half_steps not null,
  criterion_2 public.ielts_half_steps not null,
  criterion_3 public.ielts_half_steps not null,
  criterion_4 public.ielts_half_steps not null,
  reason_1 text not null check (char_length(btrim(reason_1)) between 1 and 2000),
  reason_2 text not null check (char_length(btrim(reason_2)) between 1 and 2000),
  reason_3 text not null check (char_length(btrim(reason_3)) between 1 and 2000),
  reason_4 text not null check (char_length(btrim(reason_4)) between 1 and 2000),
  band_half_steps public.ielts_half_steps not null,
  foreign key (writing_id, student_id) references public.ielts_writing(id, student_id) on delete cascade,
  check ((rubric = 'writing') = (writing_id is not null)),
  check (published_at is null or published_at >= assessed_at)
);
comment on column public.ielts_assessments.criterion_1 is 'Writing: Task Achievement (Task 1) / Task Response (Task 2); Speaking: Fluency and Coherence';
comment on column public.ielts_assessments.criterion_2 is 'Writing: Coherence and Cohesion; Speaking: Lexical Resource';
comment on column public.ielts_assessments.criterion_3 is 'Writing: Lexical Resource; Speaking: Grammatical Range and Accuracy';
comment on column public.ielts_assessments.criterion_4 is 'Writing: Grammatical Range and Accuracy; Speaking: Pronunciation';
create index ielts_assessment_progress on public.ielts_assessments(student_id, rubric, assessed_at desc) where published_at is not null;

-- Always derived from the marked criteria; a short-writing ceiling is versioned, not applied to Speaking.
create function ielts_private.score_assessment() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.rubric = 'writing' and (select w.word_count from public.ielts_writing w where w.id = new.writing_id) <= 20 then
    new.band_half_steps := 2;
  else
    new.band_half_steps := (new.criterion_1 + new.criterion_2 + new.criterion_3 + new.criterion_4 + 2) / 4;
  end if;
  return new;
end;
$$;
revoke all on function ielts_private.score_assessment() from public;
create trigger score_ielts_assessment before insert or update on public.ielts_assessments for each row execute function ielts_private.score_assessment();

-- Store a practice event, not every keystroke or request; answer keys stay server-side.
create table public.ielts_practice (
  id bigint generated always as identity primary key,
  student_id uuid not null default auth.uid() references public.ielts_students(account_id) on delete cascade,
  exercise_key text not null check (char_length(exercise_key) between 1 and 160),
  skill text not null check (skill in ('listening','reading','writing','speaking','grammar','lexis')),
  earned smallint not null,
  possible smallint not null check (possible between 1 and 100),
  attempted_at timestamptz not null default now(),
  check (earned between 0 and possible)
);
create index ielts_practice_history on public.ielts_practice(student_id, attempted_at desc);

alter table ielts_private.tutors enable row level security;
alter table public.ielts_students enable row level security;
alter table public.ielts_writing enable row level security;
alter table public.ielts_assessments enable row level security;
alter table public.ielts_practice enable row level security;
revoke all on public.ielts_students, public.ielts_writing, public.ielts_assessments, public.ielts_practice from public, anon, authenticated;
grant select on public.ielts_students, public.ielts_writing, public.ielts_assessments, public.ielts_practice to authenticated;
grant update (target_half_steps, exam_date) on public.ielts_students to authenticated;
grant insert (rubric, student_id, writing_id, assessed_at, published_at, criterion_1, criterion_2, criterion_3, criterion_4, reason_1, reason_2, reason_3, reason_4) on public.ielts_assessments to authenticated;
grant update (published_at, criterion_1, criterion_2, criterion_3, criterion_4, reason_1, reason_2, reason_3, reason_4) on public.ielts_assessments to authenticated;

create policy students_read on public.ielts_students for select to authenticated using ((select ielts_private.is_tutor()) or ((select auth.uid()) = account_id and archived_at is null));
create policy students_update_goal on public.ielts_students for update to authenticated using ((select auth.uid()) = account_id and archived_at is null) with check ((select auth.uid()) = account_id and archived_at is null);
create policy writing_read on public.ielts_writing for select to authenticated using ((select ielts_private.is_tutor()) or ((select auth.uid()) = student_id and (select ielts_private.is_enrolled())));
create policy assessments_read on public.ielts_assessments for select to authenticated using ((select ielts_private.is_tutor()) or ((select auth.uid()) = student_id and (select ielts_private.is_enrolled()) and published_at <= now()));
create policy assessments_tutor_insert on public.ielts_assessments for insert to authenticated with check ((select ielts_private.is_tutor()));
create policy assessments_tutor_update_draft on public.ielts_assessments for update to authenticated using ((select ielts_private.is_tutor()) and published_at is null) with check ((select ielts_private.is_tutor()));
create policy practice_read on public.ielts_practice for select to authenticated using ((select ielts_private.is_tutor()) or ((select auth.uid()) = student_id and (select ielts_private.is_enrolled())));

-- The caller cannot supply a student ID. Recheck enrollment/track inside the write, and use a client request ID to make retries safe.
create function ielts_private.ielts_submit_writing(
  request_id uuid, task public.ielts_task, prompt_key text, prompt_text text, body text, seconds_used integer
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  selected_track public.ielts_track;
  saved_id uuid;
begin
  if actor is null or request_id is null then raise exception 'Not allowed' using errcode = '42501'; end if;
  select s.track into selected_track from public.ielts_students s where s.account_id = actor and s.archived_at is null for share;
  if not found then raise exception 'Not enrolled' using errcode = '42501'; end if;
  insert into public.ielts_writing (id, student_id, task, track, prompt_key, prompt_text, body, seconds_used)
    values (request_id, actor, task, selected_track, prompt_key, prompt_text, body, seconds_used)
    on conflict (id) do nothing returning id into saved_id;
  if saved_id is not null then return saved_id; end if;
  select w.id into saved_id from public.ielts_writing w where w.id = request_id and w.student_id = actor
    and w.task = ielts_submit_writing.task and w.prompt_key = ielts_submit_writing.prompt_key
    and w.prompt_text = ielts_submit_writing.prompt_text and w.body = ielts_submit_writing.body
    and w.seconds_used = ielts_submit_writing.seconds_used;
  if saved_id is null then raise exception 'Request conflict' using errcode = '23505'; end if;
  return saved_id;
end;
$$;
revoke all on function ielts_private.ielts_submit_writing(uuid, public.ielts_task, text, text, text, integer) from public, anon, authenticated;
grant execute on function ielts_private.ielts_submit_writing(uuid, public.ielts_task, text, text, text, integer) to authenticated;

create function public.ielts_submit_writing(
  request_id uuid, task public.ielts_task, prompt_key text, prompt_text text, body text, seconds_used integer
) returns uuid language sql security invoker set search_path = '' as $$
  select ielts_private.ielts_submit_writing(request_id, task, prompt_key, prompt_text, body, seconds_used);
$$;
revoke all on function public.ielts_submit_writing(uuid, public.ielts_task, text, text, text, integer) from public, anon, authenticated;
grant execute on function public.ielts_submit_writing(uuid, public.ielts_task, text, text, text, integer) to authenticated;

-- Progress uses published assessment rows directly, without a duplicated series or a privileged view.
commit;
