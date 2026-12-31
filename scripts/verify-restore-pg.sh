#!/usr/bin/env bash
# Integrity-checked isolated restore verification drill for Swadesh HRMS encrypted PostgreSQL backups.
# Fails non-zero on:
#   - missing or mismatched archive SHA-256 checksum
#   - missing or mismatched manifest / manifest SHA-256 / BACKUP_SHA256 binding
#   - authenticated decryption failure (bad key, tampered ciphertext, missing auth tag/MDC)
#   - pg_restore failure (--exit-on-error)
#   - missing or extra application tables, or ANY row-count mismatch against trusted manifest
#   - ANY _prisma_migrations mismatch (missing, extra, rolled_back, or incomplete)
# Always drops the isolated ephemeral database via EXIT trap, even on failure.

set -euo pipefail
umask 077

: "${BACKUP_FILE:?BACKUP_FILE path must be set}"
: "${SHA_FILE:=${BACKUP_FILE}.sha256}"
: "${MANIFEST_FILE:=${BACKUP_FILE}.manifest}"
: "${MANIFEST_SHA_FILE:=${MANIFEST_FILE}.sha256}"
: "${PG_ADMIN_URL:?PG_ADMIN_URL (pointing to postgres maintenance DB) must be set}"
DRILL_DB="${DRILL_DB:-hrms_restore_drill}"
BACKUP_ENCRYPT_TOOL="${BACKUP_ENCRYPT_TOOL:-age}"

# Validate required artifacts exist before touching Postgres
for req_file in "$BACKUP_FILE" "$SHA_FILE" "$MANIFEST_FILE"; do
  if [[ ! -f "$req_file" ]]; then
    echo "ERROR: Required file not found: $req_file" >&2
    exit 1
  fi
done

# 1. Verify archive checksum BEFORE attempting decryption or restore
BACKUP_DIR_NAME="$(dirname "$BACKUP_FILE")"
EXPECTED_ARCHIVE_SHA="$(awk '{print $1}' "$SHA_FILE" | head -n1)"
ACTUAL_ARCHIVE_SHA="$(sha256sum "$BACKUP_FILE" | awk '{print $1}')"
if [[ -z "$EXPECTED_ARCHIVE_SHA" || "$EXPECTED_ARCHIVE_SHA" != "$ACTUAL_ARCHIVE_SHA" ]]; then
  echo "ERROR: Archive SHA-256 mismatch (expected=${EXPECTED_ARCHIVE_SHA:-empty}, actual=${ACTUAL_ARCHIVE_SHA})" >&2
  exit 1
fi
echo "Archive SHA-256 verified: $ACTUAL_ARCHIVE_SHA"

# 2. Verify manifest checksum (when companion .sha256 exists) and archive binding
if [[ -f "$MANIFEST_SHA_FILE" ]]; then
  EXPECTED_MANIFEST_SHA="$(awk '{print $1}' "$MANIFEST_SHA_FILE" | head -n1)"
  ACTUAL_MANIFEST_SHA="$(sha256sum "$MANIFEST_FILE" | awk '{print $1}')"
  if [[ -z "$EXPECTED_MANIFEST_SHA" || "$EXPECTED_MANIFEST_SHA" != "$ACTUAL_MANIFEST_SHA" ]]; then
    echo "ERROR: Manifest SHA-256 mismatch (expected=${EXPECTED_MANIFEST_SHA:-empty}, actual=${ACTUAL_MANIFEST_SHA})" >&2
    exit 1
  fi
  echo "Manifest SHA-256 verified: $ACTUAL_MANIFEST_SHA"
elif [[ "${ALLOW_UNSIGNED_MANIFEST:-false}" != "true" ]]; then
  echo "ERROR: Manifest checksum file missing: $MANIFEST_SHA_FILE (set ALLOW_UNSIGNED_MANIFEST=true only for externally verified manifests)" >&2
  exit 1
fi

MANIFEST_BACKUP_SHA="$(grep -E '^BACKUP_SHA256=' "$MANIFEST_FILE" | head -n1 | cut -d= -f2- || true)"
if [[ -z "$MANIFEST_BACKUP_SHA" || "$MANIFEST_BACKUP_SHA" != "$ACTUAL_ARCHIVE_SHA" ]]; then
  echo "ERROR: Manifest BACKUP_SHA256 does not match verified archive SHA-256 (manifest=${MANIFEST_BACKUP_SHA:-empty}, archive=${ACTUAL_ARCHIVE_SHA})" >&2
  exit 1
fi

EXPECTED_STATE="$(mktemp)"
ACTUAL_STATE="$(mktemp)"
chmod 600 "$EXPECTED_STATE" "$ACTUAL_STATE"

cleanup() {
  local rc=$?
  rm -f "$EXPECTED_STATE" "$ACTUAL_STATE"
  psql "$PG_ADMIN_URL" -v ON_ERROR_STOP=1 -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = '${DRILL_DB}' AND pid <> pg_backend_pid();" >/dev/null 2>&1 || true
  psql "$PG_ADMIN_URL" -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS \"${DRILL_DB}\";" >/dev/null 2>&1 || true
  if [[ $rc -ne 0 ]]; then
    echo "Restore drill FAILED (exit=$rc). Ephemeral DB cleaned up: $DRILL_DB" >&2
  fi
  exit $rc
}
trap cleanup EXIT

grep -E '^(TABLE|MIGRATION):' "$MANIFEST_FILE" | LC_ALL=C sort > "$EXPECTED_STATE"
if ! grep -q '^TABLE:_prisma_migrations=' "$EXPECTED_STATE"; then
  echo "ERROR: Trusted manifest is missing TABLE:_prisma_migrations entry" >&2
  exit 1
fi
if ! grep -q '^MIGRATION:' "$EXPECTED_STATE"; then
  echo "ERROR: Trusted manifest contains no MIGRATION: records" >&2
  exit 1
fi

# 3. Provision isolated ephemeral restore database
psql "$PG_ADMIN_URL" -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS \"${DRILL_DB}\";"
psql "$PG_ADMIN_URL" -v ON_ERROR_STOP=1 -c "CREATE DATABASE \"${DRILL_DB}\";"

TARGET_URL="${PG_ADMIN_URL%/*}/${DRILL_DB}"

# 4. Authenticated decrypt piped with strict pipefail into pg_restore --exit-on-error
if [[ "$BACKUP_ENCRYPT_TOOL" == "age" ]]; then
  : "${AGE_IDENTITY_FILE:?AGE_IDENTITY_FILE private identity path must be set (outside repo/backups)}"
  age --decrypt -i "$AGE_IDENTITY_FILE" "$BACKUP_FILE" | pg_restore --no-owner --no-acl --exit-on-error --dbname="$TARGET_URL"
elif [[ "$BACKUP_ENCRYPT_TOOL" == "gpg" ]]; then
  gpg --batch --decrypt "$BACKUP_FILE" | pg_restore --no-owner --no-acl --exit-on-error --dbname="$TARGET_URL"
else
  echo "ERROR: Unsupported BACKUP_ENCRYPT_TOOL: $BACKUP_ENCRYPT_TOOL (use age or gpg)" >&2
  exit 1
fi

# 5. Extract ALL public base tables + row counts and ALL _prisma_migrations statuses from restored DB
{
  psql "$TARGET_URL" -v ON_ERROR_STOP=1 -t -A -c "
    SELECT 'TABLE:' || table_name || '=' ||
      (xpath('/row/cnt/text()', query_to_xml(format('SELECT count(*) AS cnt FROM %I.%I', table_schema, table_name), false, true, '')))[1]::text::int
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
    ORDER BY table_name;
  "

  psql "$TARGET_URL" -v ON_ERROR_STOP=1 -t -A -c "
    SELECT 'MIGRATION:' || migration_name || '=' ||
      CASE
        WHEN finished_at IS NOT NULL AND rolled_back_at IS NULL THEN 'applied'
        WHEN rolled_back_at IS NOT NULL THEN 'rolled_back'
        ELSE 'incomplete'
      END
    FROM public._prisma_migrations
    ORDER BY migration_name;
  "
} | LC_ALL=C sort > "$ACTUAL_STATE"

# 6. Assert zero incomplete/rolled-back migrations and exact full parity with trusted manifest
if grep -E '^MIGRATION:.*=(incomplete|rolled_back)$' "$ACTUAL_STATE" >/dev/null; then
  echo "ERROR: Restored database contains incomplete or rolled-back Prisma migrations:" >&2
  grep -E '^MIGRATION:.*=(incomplete|rolled_back)$' "$ACTUAL_STATE" >&2
  exit 1
fi

if ! diff -u "$EXPECTED_STATE" "$ACTUAL_STATE"; then
  echo "ERROR: Restored database state does not match trusted manifest ($MANIFEST_FILE)!" >&2
  exit 1
fi

TABLE_COUNT="$(grep -c '^TABLE:' "$ACTUAL_STATE")"
MIG_COUNT="$(grep -c '^MIGRATION:' "$ACTUAL_STATE")"
echo "Restore drill PASSED on ephemeral DB: $DRILL_DB (dir=$BACKUP_DIR_NAME, tables=$TABLE_COUNT, migrations=$MIG_COUNT, mismatches=0)."
