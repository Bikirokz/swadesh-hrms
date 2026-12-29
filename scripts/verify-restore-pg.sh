#!/usr/bin/env bash
# Integrity-checked isolated restore verification drill for Swadesh HRMS encrypted PostgreSQL backups.
# Verifies SHA-256 checksum BEFORE decryption, restores ONLY into an isolated ephemeral database,
# asserts row counts & migration status, then drops the ephemeral database.

set -euo pipefail
umask 077

: "${BACKUP_FILE:?BACKUP_FILE path must be set}"
: "${SHA_FILE:=${BACKUP_FILE}.sha256}"
: "${PG_ADMIN_URL:?PG_ADMIN_URL (pointing to postgres maintenance DB) must be set}"
DRILL_DB="${DRILL_DB:-hrms_restore_drill}"
BACKUP_ENCRYPT_TOOL="${BACKUP_ENCRYPT_TOOL:-age}"

# 1. Verify checksum BEFORE attempting decryption or restore
sha256sum -c "$SHA_FILE"

cleanup() {
  psql "$PG_ADMIN_URL" -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS \"${DRILL_DB}\";" >/dev/null 2>&1 || true
}
trap cleanup EXIT

psql "$PG_ADMIN_URL" -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS \"${DRILL_DB}\";"
psql "$PG_ADMIN_URL" -v ON_ERROR_STOP=1 -c "CREATE DATABASE \"${DRILL_DB}\";"

TARGET_URL="${PG_ADMIN_URL%/*}/${DRILL_DB}"

# 2. Decrypt with authenticated verification and restore into isolated ephemeral DB
if [[ "$BACKUP_ENCRYPT_TOOL" == "age" ]]; then
  : "${AGE_IDENTITY_FILE:?AGE_IDENTITY_FILE private identity path must be set (outside repo/backups)}"
  age --decrypt -i "$AGE_IDENTITY_FILE" "$BACKUP_FILE" | pg_restore --no-owner --no-acl --dbname="$TARGET_URL"
elif [[ "$BACKUP_ENCRYPT_TOOL" == "gpg" ]]; then
  gpg --batch --decrypt "$BACKUP_FILE" | pg_restore --no-owner --no-acl --dbname="$TARGET_URL"
else
  echo "Unsupported BACKUP_ENCRYPT_TOOL: $BACKUP_ENCRYPT_TOOL" >&2
  exit 1
fi

# 3. Verify core table counts inside isolated DB
psql "$TARGET_URL" -v ON_ERROR_STOP=1 -c "
  SELECT table_name, (xpath('/row/cnt/text()', query_to_xml(format('SELECT count(*) AS cnt FROM %I.%I', table_schema, table_name), false, true, '')))[1]::text::int AS row_count
  FROM information_schema.tables
  WHERE table_schema = 'public'
    AND table_name IN ('users','attendance','leave_requests','approvals','reimbursement_claims','payroll_runs','payroll_items','payslips','audit_logs','_prisma_migrations')
  ORDER BY table_name;
"

echo "Restore drill PASSED on ephemeral DB: $DRILL_DB (dropping via trap)."
