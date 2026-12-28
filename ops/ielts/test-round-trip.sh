#!/usr/bin/env bash
set -euo pipefail
umask 077
root=$(mktemp -d /tmp/ielts-native.XXXXXX)
pg_bin=${PG_SERVER_BIN:-$(pg_config --bindir)}
pg_share=${PG_SERVER_SHARE:-$(pg_config --sharedir)}
export PGHOST="$root" PGPORT=35439 PGUSER=portal_fixture_admin GNUPGHOME="$root/gpg"
mkdir -m 700 "$GNUPGHOME" "$root/backups"
cleanup() { "$pg_bin/pg_ctl" -D "$root/db" -m fast stop >/dev/null 2>&1 || true; gpgconf --kill gpg-agent || true; rm -rf "$root"; }
trap cleanup EXIT
"$pg_bin/initdb" -D "$root/db" -L "$pg_share" --auth=trust --no-locale --username="$PGUSER" >/dev/null
"$pg_bin/pg_ctl" -D "$root/db" -l "$root/postgres.log" -o "-p $PGPORT -k $PGHOST -c listen_addresses=''" -w start >/dev/null
psql -Xqd postgres -v ON_ERROR_STOP=1 -c 'create role anon' -c 'create role authenticated' -c 'create database source' -c 'create database recovery'
for db in source recovery; do
  psql -Xqd "$db" -v ON_ERROR_STOP=1 <<'SQL'
create schema auth;
create table auth.users (id uuid primary key, email text not null, encrypted_password text not null);
create table auth.identities (id uuid primary key, user_id uuid not null references auth.users(id) on delete cascade, provider text not null);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to public;
SQL
  psql -Xqd "$db" -v ON_ERROR_STOP=1 -f supabase/migrations/202612170001_ielts_portal.sql
 done
psql -Xqd source -v ON_ERROR_STOP=1 <<'SQL'
insert into auth.users values ('11111111-1111-4111-8111-111111111111', 'student-a@example.invalid', 'fixture-only'), ('22222222-2222-4222-8222-222222222222', 'student-b@example.invalid', 'fixture-only'), ('33333333-3333-4333-8333-333333333333', 'tutor@example.invalid', 'fixture-only');
insert into auth.identities values ('99999999-9999-4999-8999-999999999999','11111111-1111-4111-8111-111111111111','email');
insert into ielts_private.tutors values ('33333333-3333-4333-8333-333333333333');
insert into ielts_students (account_id, display_name, track, target_half_steps) select id, email, 'academic', 14 from auth.users where email like 'student%';
insert into ielts_writing (id, student_id, task, track, prompt_key, prompt_text, body, seconds_used) values ('44444444-4444-4444-8444-444444444444','11111111-1111-4111-8111-111111111111','task2','academic','fixture','Fixture question','A clear answer considers both sides of this question, and gives a specific example before making a final decision about it.',60);
insert into ielts_assessments (student_id,writing_id,rubric,published_at,criterion_1,criterion_2,criterion_3,criterion_4,reason_1,reason_2,reason_3,reason_4) values ('11111111-1111-4111-8111-111111111111','44444444-4444-4444-8444-444444444444','writing',now(),12,12,13,13,'One','Two','Three','Four');
insert into ielts_practice (student_id,exercise_key,skill,earned,possible) values ('11111111-1111-4111-8111-111111111111','fixture','grammar',2,3);
SQL
printf '[source-fixture]\ndbname=source\n[recovery-fixture]\ndbname=recovery\n' > "$root/pgservices"
export PGSERVICEFILE="$root/pgservices" IELTS_BACKUP_DIR="$root/backups"
gpg --quiet --batch --pinentry-mode loopback --passphrase '' --quick-gen-key 'Fixture only <test@example.invalid>' rsa2048 encr 1d
a=$(gpg --batch --with-colons --list-keys fixture | awk -F: '$1=="fpr" {print $10;exit}')
PGSERVICE=source-fixture IELTS_GPG_RECIPIENT="$a" ops/ielts/backup.sh
archive=$(find "$root/backups" -name '*.gpg' -type f -print -quit)
PGSERVICE=recovery-fixture IELTS_ALLOW_EMPTY_RESTORE=recovery-fixture ops/ielts/restore.sh "$archive"
probe=$(psql -XqAtd recovery -v ON_ERROR_STOP=1 <<'SQL'
select (select count(*) from auth.users) || '|' || (select count(*) from auth.identities) || '|' || (select count(*) from ielts_private.tutors) || '|' || (select max(band_half_steps) from ielts_assessments) || '|' || nextval('ielts_practice_id_seq');
set role authenticated;
select set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
select count(*) from ielts_writing;
select set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
select count(*) from ielts_writing;
SQL
)
[[ $probe == $'3|1|1|13|2\n11111111-1111-4111-8111-111111111111\n1\n22222222-2222-4222-8222-222222222222\n0' ]]
if PGSERVICE=recovery-fixture IELTS_ALLOW_EMPTY_RESTORE=recovery-fixture ops/ielts/restore.sh "$archive"; then echo 'Restore should refuse a nonempty target' >&2; exit 1; fi
echo 'PASS: encrypted backup -> empty native PostgreSQL database; Auth references, writing, published band, sequence, and cross-account isolation recovered. Refused nonempty restore.'
