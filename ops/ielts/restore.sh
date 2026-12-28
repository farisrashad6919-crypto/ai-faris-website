#!/usr/bin/env bash
# Restore only to a detached, empty recovery database with the matching migrations already applied.
set -euo pipefail
umask 077
(( $# == 1 )) || { echo 'Usage: restore.sh encrypted-backup.gpg' >&2; exit 2; }
: "${PGSERVICE:?Set the isolated recovery database service name}"
: "${IELTS_ALLOW_EMPTY_RESTORE:?Set to the exact isolated recovery service name}"
[[ $PGSERVICE == "$IELTS_ALLOW_EMPTY_RESTORE" ]] || { echo 'Recovery service name does not match.' >&2; exit 2; }
[[ -f $1 ]]
work=$(mktemp -d "${IELTS_RESTORE_SCRATCH:-/dev/shm}/ielts-restore.XXXXXX")
trap 'rm -rf -- "$work"' EXIT
empty=$(psql -XqAt -v ON_ERROR_STOP=1 <<'SQL'
select not (exists(select from auth.users) or exists(select from auth.identities)
  or exists(select from ielts_private.tutors) or exists(select from public.ielts_students)
  or exists(select from public.ielts_writing) or exists(select from public.ielts_assessments)
  or exists(select from public.ielts_practice));
SQL
)
[[ $empty = t ]] || { echo 'Refused: the recovery target is not empty.' >&2; exit 2; }
gpg --batch --output "$work/data" --decrypt -- "$1"
pg_restore --list "$work/data" > "$work/list"
# List only the expected data records, in FK order. Keep schema, auth settings and role ownership out of backups.
for row in 'TABLE DATA auth users' 'TABLE DATA auth identities' 'TABLE DATA ielts_private tutors' \
  'TABLE DATA public ielts_students' 'TABLE DATA public ielts_writing' 'TABLE DATA public ielts_assessments' \
  'TABLE DATA public ielts_practice' 'SEQUENCE SET public ielts_practice_id_seq'; do
  awk -v pattern="$row" 'index($0," "pattern" "){ print; ++n } END { if (n!=1) exit 1 }' "$work/list" >> "$work/restore"
done
pg_restore --data-only --no-owner --no-acl --exit-on-error --single-transaction \
  --use-list="$work/restore" --dbname="service=$PGSERVICE" "$work/data"
echo 'Restore finished. Check sign-in and cross-account access before switching any app traffic.'
