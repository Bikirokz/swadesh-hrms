#!/usr/bin/env bash
# Integrity-checked isolated restore verification drill for Swadesh HRMS encrypted PostgreSQL backups.
# Fails non-zero on:
#   - invalid, unsafe, maintenance, or protected DRILL_DB identifier (checked BEFORE any SQL or trap)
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
DRILL_DB="${DRILL_DB-hrms_restore_drill}"
BACKUP_ENCRYPT_TOOL="${BACKUP_ENCRYPT_TOOL:-age}"

# Strict ASCII validation for DRILL_DB BEFORE installing any trap or executing any SQL.
# Allows only 'hrms_restore_drill' or 'hrms_restore_drill_<1..40 lowercase alnum/underscore>'.
validate_drill_db() {
  local candidate="$1"
  local maint_db="$2"
  local protected_csv="${3:-}"

  if [[ -z "$candidate" ]]; then
    echo "ERROR: DRILL_DB must not be empty." >&2
    return 1
  fi

  case "$candidate" in
    *$'\n'*|*$'\r'*|*$'\t'*|*' '*)
      echo "ERROR: DRILL_DB must not contain whitespace or control characters." >&2
      return 1
      ;;
  esac

  if ! LC_ALL=C bash -c '[[ "$1" =~ ^hrms_restore_drill(_[a-z0-9_]{1,40})?$ ]]' _ "$candidate"; then
    echo "ERROR: Invalid DRILL_DB '$candidate'. Must match ^hrms_restore_drill(_[a-z0-9_]{1,40})?$" >&2
    return 1
  fi

  if [[ -n "$maint_db" && "$candidate" == "$maint_db" ]]; then
    echo "ERROR: DRILL_DB '$candidate' must not match the maintenance database '$maint_db'." >&2
    return 1
  fi

  local combined_protected="postgres,template0,template1,hrms_dev,hrms_prod,hrms_staging"
  if [[ -n "$protected_csv" ]]; then
    combined_protected="${combined_protected},${protected_csv}"
  fi

  local entry
  local IFS=','
  for entry in $combined_protected; do
    entry="${entry#"${entry%%[![:space:]]*}"}"
    entry="${entry%"${entry##*[![:space:]]}"}"
    if [[ -n "$entry" && "$candidate" == "$entry" ]]; then
      echo "ERROR: DRILL_DB '$candidate' matches protected database '$entry'." >&2
      return 1
    fi
  done

  return 0
}

# Extract maintenance DB name and optional query string from PG_ADMIN_URL
ADMIN_URL_NO_QUERY="${PG_ADMIN_URL%%\?*}"
ADMIN_URL_QUERY=""
if [[ "$PG_ADMIN_URL" == *\?* ]]; then
  ADMIN_URL_QUERY="?${PG_ADMIN_URL#*\?}"
fi
MAINT_DB="${ADMIN_URL_NO_QUERY##*/}"

validate_drill_db "$DRILL_DB" "$MAINT_DB" "${PROTECTED_DBS:-}" || exit 1
readonly VALIDATED_DRILL_DB="$DRILL_DB"
readonly VALIDATED_MAINT_DB="$MAINT_DB"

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
DRILL_DB_TOUCHED=false

drop_validated_drill_db() {
  # Defense-in-depth: re-verify before ANY terminate/drop SQL runs.
  validate_drill_db "$VALIDATED_DRILL_DB" "$VALIDATED_MAINT_DB" "${PROTECTED_DBS:-}" >/dev/null 2>&1 || return 1
  psql "$PG_ADMIN_URL" -v ON_ERROR_STOP=1 -v drill_db="$VALIDATED_DRILL_DB" <<'SQL'
SELECT pg_terminate_backend(pid)
  FROM pg_stat_activity
 WHERE datname = :'drill_db'
   AND pid <> pg_backend_pid();
DROP DATABASE IF EXISTS :"drill_db";
SQL
}

cleanup() {
  local rc=$?
  rm -f "$EXPECTED_STATE" "$ACTUAL_STATE"
  if [[ "$DRILL_DB_TOUCHED" == "true" ]]; then
    drop_validated_drill_db >/dev/null 2>&1 || true
    if [[ $rc -ne 0 ]]; then
      echo "Restore drill FAILED (exit=$rc). Ephemeral DB cleaned up: $VALIDATED_DRILL_DB" >&2
    fi
  elif [[ $rc -ne 0 ]]; then
    echo "Restore drill FAILED (exit=$rc). No ephemeral DB was modified." >&2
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

# 3. Provision isolated ephemeral restore database using psql-quoted identifiers (zero string interpolation)
DRILL_DB_TOUCHED=true
drop_validated_drill_db
psql "$PG_ADMIN_URL" -v ON_ERROR_STOP=1 -v drill_db="$VALIDATED_DRILL_DB" <<'SQL'
CREATE DATABASE :"drill_db";
SQL

TARGET_URL="${ADMIN_URL_NO_QUERY%/*}/${VALIDATED_DRILL_DB}${ADMIN_URL_QUERY}"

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
echo "Restore drill PASSED on ephemeral DB: $VALIDATED_DRILL_DB (dir=$BACKUP_DIR_NAME, tables=$TABLE_COUNT, migrations=$MIG_COUNT, mismatches=0)."
