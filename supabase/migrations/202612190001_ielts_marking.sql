-- Marking desk for the IELTS portal.
-- Adds the tutor's queue, a public "is the signed-in account the tutor" check,
-- and corrections to released marks with an audit trail.
-- Apply after 202612170001_ielts_portal.sql, in the same order.
begin;

-- The app asks whether the signed-in account is the tutor without exposing the roster.
create function public.ielts_is_tutor() returns boolean
language sql stable set search_path = '' as $$
  select ielts_private.is_tutor();
$$;
revoke all on function public.ielts_is_tutor() from public, anon, authenticated;
grant execute on function public.ielts_is_tutor() to authenticated;

-- The tutor's queue: submissions with no mark, then drafts waiting to be released.
-- Oldest first so nothing goes stale. Guarded inside the function, so a student
-- who calls it gets no rows.
create function public.ielts_tutor_queue() returns table (
  writing_id uuid,
  student_id uuid,
  display_name text,
  task public.ielts_task,
  track public.ielts_track,
  word_count integer,
  submitted_at timestamptz,
  assessment_id uuid,
  has_draft boolean
)
language sql stable security definer set search_path = '' as $$
  select w.id, w.student_id, s.display_name, w.task, w.track, w.word_count, w.submitted_at, a.id,
         (a.id is not null)
  from public.ielts_writing w
  join public.ielts_students s on s.account_id = w.student_id
  left join public.ielts_assessments a on a.writing_id = w.id
  where ielts_private.is_tutor() and (a.id is null or a.published_at is null)
  order by w.submitted_at
  limit 200;
$$;
revoke all on function public.ielts_tutor_queue() from public, anon, authenticated;
grant execute on function public.ielts_tutor_queue() to authenticated;

-- A released mark can be corrected. Every change to a released mark is kept, and
-- the student sees the correction date rather than a silent change.
alter table public.ielts_assessments add column revised_at timestamptz;

create table ielts_private.mark_revisions (
  id bigint generated always as identity primary key,
  assessment_id uuid not null references public.ielts_assessments(id) on delete cascade,
  student_id uuid not null,
  revised_at timestamptz not null default now(),
  revised_by uuid,
  previous jsonb not null,
  current jsonb not null
);
revoke all on table ielts_private.mark_revisions from public, anon, authenticated;
create index mark_revisions_assessment on ielts_private.mark_revisions(assessment_id, revised_at desc);

-- Named to run after score_ielts_assessment, so the logged band is the recomputed one.
create function ielts_private.log_released_mark() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.published_at is not null and (
    new.criterion_1, new.criterion_2, new.criterion_3, new.criterion_4,
    new.reason_1, new.reason_2, new.reason_3, new.reason_4, new.published_at
  ) is distinct from (
    old.criterion_1, old.criterion_2, old.criterion_3, old.criterion_4,
    old.reason_1, old.reason_2, old.reason_3, old.reason_4, old.published_at
  ) then
    insert into ielts_private.mark_revisions (assessment_id, student_id, revised_by, previous, current)
    values (
      old.id, old.student_id, (select auth.uid()),
      jsonb_build_object(
        'criterion_1', old.criterion_1, 'criterion_2', old.criterion_2,
        'criterion_3', old.criterion_3, 'criterion_4', old.criterion_4,
        'reason_1', old.reason_1, 'reason_2', old.reason_2,
        'reason_3', old.reason_3, 'reason_4', old.reason_4,
        'band_half_steps', old.band_half_steps, 'published_at', old.published_at),
      jsonb_build_object(
        'criterion_1', new.criterion_1, 'criterion_2', new.criterion_2,
        'criterion_3', new.criterion_3, 'criterion_4', new.criterion_4,
        'reason_1', new.reason_1, 'reason_2', new.reason_2,
        'reason_3', new.reason_3, 'reason_4', new.reason_4,
        'band_half_steps', new.band_half_steps, 'published_at', new.published_at));
    new.revised_at := now();
  end if;
  return new;
end;
$$;
revoke all on function ielts_private.log_released_mark() from public;
create trigger zz_log_released_mark before update on public.ielts_assessments
  for each row execute function ielts_private.log_released_mark();

-- The tutor may correct a released mark; the trigger above records it.
drop policy assessments_tutor_update_draft on public.ielts_assessments;
create policy assessments_tutor_update on public.ielts_assessments for update to authenticated
  using ((select ielts_private.is_tutor())) with check ((select ielts_private.is_tutor()));

commit;
