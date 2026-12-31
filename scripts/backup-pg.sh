#!/usr/bin/env bash
# Daily authenticated-encrypted PostgreSQL backup script for Swadesh HRMS.
# Requires gpg (OpenPGP AEAD/MDC) or age; public key MUST live outside Git & outside backup dir.
# Emits:
#   - hrms-<UTC_TS>.pgdump.{age|gpg}            (authenticated ciphertext)
#   - hrms-<UTC_TS>.pgdump.{age|gpg}.sha256     (archive SHA-256 checksum)
#   - hrms-<UTC_TS>.pgdump.{age|gpg}.manifest   (non-PII table counts + applied Prisma migrations)
#   - hrms-<UTC_TS>.pgdump.{age|gpg}.manifest.sha256
# Retention/purge schedule is a SEPARATE operational policy (not OQ-11). Never auto-purge without approval.

set -euo pipefail
umask 077

: "${DATABASE_URL:?DATABASE_URL must be set}"
: "${BACKUP_DIR:?BACKUP_DIR must be set (outside repository)}"
BACKUP_ENCRYPT_TOOL="${BACKUP_ENCRYPT_TOOL:-age}" # age | gpg

TS="$(date -u +%Y%m%dT%H%M%SZ)"
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"

EXT="enc"
if [[ "$BACKUP_ENCRYPT_TOOL" == "age" ]]; then
  : "${AGE_RECIPIENT:?AGE_RECIPIENT public key must be set (write-only runner access)}"
  EXT="age"
elif [[ "$BACKUP_ENCRYPT_TOOL" == "gpg" ]]; then
  : "${GPG_RECIPIENT:?GPG_RECIPIENT public key ID/fingerprint must be set}"
  EXT="gpg"
else
  echo "Unsupported BACKUP_ENCRYPT_TOOL: $BACKUP_ENCRYPT_TOOL (use age or gpg)" >&2
  exit 1
fi

FINAL_FILE="${BACKUP_DIR}/hrms-${TS}.pgdump.${EXT}"
PART_FILE="${FINAL_FILE}.part"
SHA_FILE="${FINAL_FILE}.sha256"
MANIFEST_FILE="${FINAL_FILE}.manifest"
MANIFEST_PART="${MANIFEST_FILE}.part"
MANIFEST_SHA_FILE="${MANIFEST_FILE}.sha256"

cleanup() {
  rm -f "$PART_FILE" "$MANIFEST_PART"
}
trap cleanup EXIT

# 1. Capture repeatable-read encrypted dump via pg_dump + authenticated encryption.
if [[ "$BACKUP_ENCRYPT_TOOL" == "age" ]]; then
  pg_dump --format=custom --no-owner --no-acl "$DATABASE_URL" | age -r "$AGE_RECIPIENT" -o "$PART_FILE"
else
  pg_dump --format=custom --no-owner --no-acl "$DATABASE_URL" | gpg --batch --yes --encrypt --trust-model always -r "$GPG_RECIPIENT" -o "$PART_FILE"
fi

chmod 600 "$PART_FILE"
mv "$PART_FILE" "$FINAL_FILE"

ARCHIVE_SHA="$(sha256sum "$FINAL_FILE" | awk '{print $1}')"
printf '%s  %s\n' "$ARCHIVE_SHA" "$(basename "$FINAL_FILE")" > "$SHA_FILE"
chmod 600 "$SHA_FILE"

# 2. Emit non-PII trusted verification manifest (exact table counts + applied Prisma migrations).
{
  printf 'MANIFEST_VERSION=1\n'
  printf 'CREATED_AT_UTC=%s\n' "$TS"
  printf 'ENCRYPT_TOOL=%s\n' "$BACKUP_ENCRYPT_TOOL"
  printf 'BACKUP_FILE=%s\n' "$(basename "$FINAL_FILE")"
  printf 'BACKUP_SHA256=%s\n' "$ARCHIVE_SHA"

  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -t -A -c "
    SELECT 'TABLE:' || table_name || '=' ||
      (xpath('/row/cnt/text()', query_to_xml(format('SELECT count(*) AS cnt FROM %I.%I', table_schema, table_name), false, true, '')))[1]::text::int
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    ORDER BY table_name;
  "

  psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -t -A -c "
    SELECT 'MIGRATION:' || migration_name || '=' ||
      CASE
        WHEN finished_at IS NOT NULL AND rolled_back_at IS NULL THEN 'applied'
        WHEN rolled_back_at IS NOT NULL THEN 'rolled_back'
        ELSE 'incomplete'
      END
    FROM public._prisma_migrations
    ORDER BY migration_name;
  "
} > "$MANIFEST_PART"

chmod 600 "$MANIFEST_PART"
mv "$MANIFEST_PART" "$MANIFEST_FILE"

MANIFEST_SHA="$(sha256sum "$MANIFEST_FILE" | awk '{print $1}')"
printf '%s  %s\n' "$MANIFEST_SHA" "$(basename "$MANIFEST_FILE")" > "$MANIFEST_SHA_FILE"
chmod 600 "$MANIFEST_SHA_FILE"

trap - EXIT

echo "Encrypted backup completed: $FINAL_FILE"
echo "Checksum written: $SHA_FILE"
echo "Manifest written: $MANIFEST_FILE"
echo "Manifest checksum written: $MANIFEST_SHA_FILE"
