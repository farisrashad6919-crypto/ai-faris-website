-- IELTS portal schema (PostgreSQL / Supabase). Idempotent: safe to run more than once.
create table if not exists ielts_students (
  id text primary key,
  name text not null,
  track text not null check (track in ('academic','general')),
  token text not null unique,
  target_band numeric(2,1),
  exam_date date,
  placement_level text,
  placement_at timestamptz,
  notes text not null default '',
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);

create table if not exists ielts_links (
  id text primary key,
  url text not null,
  title text not null,
  note text not null default '',
  student_id text references ielts_students(id) on delete cascade,
  due_date date,
  created_at timestamptz not null default now()
);

create table if not exists ielts_link_progress (
  student_id text not null references ielts_students(id) on delete cascade,
  link_id text not null references ielts_links(id) on delete cascade,
  done_at timestamptz not null default now(),
  primary key (student_id, link_id)
);

create table if not exists ielts_prompts (
  id text primary key,
  task text not null check (task in ('task1','task2')),
  track text check (track in ('academic','general')),
  title text not null,
  text text not null,
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists ielts_submissions (
  id text primary key,
  student_id text not null references ielts_students(id) on delete cascade,
  task text not null check (task in ('task1','task2')),
  prompt_id text,
  prompt_title text not null default '',
  prompt_text text not null default '',
  body text not null default '',
  word_count integer not null default 0,
  seconds_used integer not null default 0,
  timer_minutes integer,
  over_time boolean not null default false,
  status text not null default 'draft' check (status in ('draft','submitted','returned')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  submitted_at timestamptz
);
create index if not exists ielts_submissions_student_idx on ielts_submissions (student_id, status);
create index if not exists ielts_submissions_queue_idx on ielts_submissions (status, submitted_at);

create table if not exists ielts_feedback (
  id text primary key,
  submission_id text not null unique references ielts_submissions(id) on delete cascade,
  task_score numeric(2,1),
  coherence_score numeric(2,1),
  lexical_score numeric(2,1),
  grammar_score numeric(2,1),
  task_comment text not null default '',
  coherence_comment text not null default '',
  lexical_comment text not null default '',
  grammar_comment text not null default '',
  comments text not null default '',
  band_estimate numeric(2,1),
  tags text[] not null default '{}',
  returned_at timestamptz,
  updated_at timestamptz not null default now()
);

create table if not exists ielts_attempts (
  id text primary key,
  student_id text references ielts_students(id) on delete set null,
  level text not null,
  breakdown jsonb not null,
  taken_at timestamptz not null default now()
);
create index if not exists ielts_attempts_student_idx on ielts_attempts (student_id, taken_at);

create table if not exists ielts_drill_progress (
  id text primary key,
  student_id text not null references ielts_students(id) on delete cascade,
  item_id text not null,
  correct boolean not null,
  answered_at timestamptz not null default now()
);
create index if not exists ielts_drill_student_idx on ielts_drill_progress (student_id, item_id);

create table if not exists contact_messages (
  id text primary key,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

-- The app connects with the owner/service role from the server only.
-- Turn on row level security so the public Supabase API keys can never read these tables.
alter table ielts_students enable row level security;
alter table ielts_links enable row level security;
alter table ielts_link_progress enable row level security;
alter table ielts_prompts enable row level security;
alter table ielts_submissions enable row level security;
alter table ielts_feedback enable row level security;
alter table ielts_attempts enable row level security;
alter table ielts_drill_progress enable row level security;
alter table contact_messages enable row level security;
