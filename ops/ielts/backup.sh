#!/usr/bin/env bash
# Source credentials come from a libpq service/password file, not arguments or Git.
set -euo pipefail
umask 077
: "${PGSERVICE:?Set the source database service name}"
: "${IELTS_BACKUP_DIR:?Set an independent private backup directory}"
: "${IELTS_GPG_RECIPIENT:?Set the full fingerprint of the backup public key}"
[[ $IELTS_GPG_RECIPIENT =~ ^[[:xdigit:]]{40,64}$ ]] || { echo 'Use the full backup-key fingerprint.' >&2; exit 1; }
[[ -d $IELTS_BACKUP_DIR && ! -L $IELTS_BACKUP_DIR && -O $IELTS_BACKUP_DIR && $(stat -c %a "$IELTS_BACKUP_DIR") == 700 ]] || { echo 'Use a private owned directory with mode 0700.' >&2; exit 1; }
name="ielts-$(date -u +%Y%m%dT%H%M%SZ).pgdump.gpg"
part=$(mktemp "$IELTS_BACKUP_DIR/.${name}.XXXXXX")
trap 'rm -f -- "$part"' EXIT
pg_dump --format=custom --data-only --no-owner --no-acl --strict-names \
  --table=auth.users --table=auth.identities --table=ielts_private.tutors \
  --table=public.ielts_students --table=public.ielts_writing --table=public.ielts_assessments \
  --table=public.ielts_practice --table=public.ielts_practice_id_seq \
| gpg --batch --yes --trust-model always --recipient "$IELTS_GPG_RECIPIENT" --output "$part" --encrypt
[[ -s $part ]]
ln -- "$part" "$IELTS_BACKUP_DIR/$name"
printf 'Encrypted IELTS backup saved: %s\n' "$name"
