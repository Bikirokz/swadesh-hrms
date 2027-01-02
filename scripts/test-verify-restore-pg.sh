#!/usr/bin/env bash
# Security & safety tests for scripts/verify-restore-pg.sh.
# Uses a temporary spy psql shim to verify:
#   1. Malicious/invalid/protected DRILL_DB values fail non-zero BEFORE any psql call occurs.
#   2. Failure after DB provisioning cleans up ONLY the validated drill DB using psql quoting.
#   3. No cleanup SQL ever targets the maintenance DB or protected databases.

set -euo pipefail

SCRIPT_PATH="$(cd "$(dirname "$0")" && pwd)/verify-restore-pg.sh"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

BIN_DIR="${TMP_DIR}/bin"
mkdir -p "$BIN_DIR"
PSQL_LOG="${TMP_DIR}/psql.log"
: > "$PSQL_LOG"

# Spy psql shim records invocation args and stdin SQL
cat > "${BIN_DIR}/psql" <<EOF
#!/usr/bin/env bash
{
  printf 'ARGS: %s\n' "\$*"
  if [[ ! -t 0 ]]; then
    printf 'STDIN:\n'
    cat
  fi
  printf '---\n'
} >> "$PSQL_LOG"
exit 0
EOF
chmod +x "${BIN_DIR}/psql"

# Spy age/pg_restore that fail so we can assert cleanup trap targets ONLY VALIDATED_DRILL_DB
cat > "${BIN_DIR}/age" <<'EOF'
#!/usr/bin/env bash
exit 42
EOF
chmod +x "${BIN_DIR}/age"

cat > "${BIN_DIR}/pg_restore" <<'EOF'
#!/usr/bin/env bash
exit 0
EOF
chmod +x "${BIN_DIR}/pg_restore"

# Minimal valid-checksum dummy archive + manifest for post-validation cleanup test
DUMMY_BACKUP="${TMP_DIR}/dummy.pgdump.age"
printf 'not-a-real-archive\n' > "$DUMMY_BACKUP"
DUMMY_SHA="$(sha256sum "$DUMMY_BACKUP" | awk '{print $1}')"
printf '%s  dummy.pgdump.age\n' "$DUMMY_SHA" > "${DUMMY_BACKUP}.sha256"
cat > "${DUMMY_BACKUP}.manifest" <<EOF
MANIFEST_VERSION=1
BACKUP_SHA256=${DUMMY_SHA}
TABLE:_prisma_migrations=1
MIGRATION:0001_init=applied
EOF
MAN_SHA="$(sha256sum "${DUMMY_BACKUP}.manifest" | awk '{print $1}')"
printf '%s  dummy.pgdump.age.manifest\n' "$MAN_SHA" > "${DUMMY_BACKUP}.manifest.sha256"
DUMMY_KEY="${TMP_DIR}/dummy.key"
printf 'dummy-key\n' > "$DUMMY_KEY"

PASSED=0
FAILED=0

assert_rejected_no_sql() {
  local label="$1"
  local drill_db="$2"
  local admin_url="${3:-postgresql://u:p@127.0.0.1:5432/postgres}"
  local protected="${4:-}"
  : > "$PSQL_LOG"

  set +e
  PATH="${BIN_DIR}:${PATH}" \
    BACKUP_FILE="$DUMMY_BACKUP" \
    PG_ADMIN_URL="$admin_url" \
    DRILL_DB="$drill_db" \
    PROTECTED_DBS="$protected" \
    AGE_IDENTITY_FILE="$DUMMY_KEY" \
    bash "$SCRIPT_PATH" >/dev/null 2>&1
  local rc=$?
  set -e

  if [[ $rc -eq 0 ]]; then
    echo "FAIL [$label]: expected non-zero exit, got 0" >&2
    FAILED=$((FAILED + 1))
    return
  fi
  if [[ -s "$PSQL_LOG" ]]; then
    echo "FAIL [$label]: psql was invoked despite invalid DRILL_DB! Log:" >&2
    cat "$PSQL_LOG" >&2
    FAILED=$((FAILED + 1))
    return
  fi
  echo "PASS [$label]: rejected (exit=$rc), 0 psql calls"
  PASSED=$((PASSED + 1))
}

# 1. Negative DRILL_DB validation tests (zero SQL calls allowed)
assert_rejected_no_sql "empty" ""
assert_rejected_no_sql "maintenance_postgres" "postgres"
assert_rejected_no_sql "protected_hrms_dev" "hrms_dev"
assert_rejected_no_sql "protected_hrms_prod" "hrms_prod"
assert_rejected_no_sql "protected_hrms_staging" "hrms_staging"
assert_rejected_no_sql "other_db" "other_database"
assert_rejected_no_sql "uppercase" "HRMS_RESTORE_DRILL"
assert_rejected_no_sql "hyphen" "hrms_restore_drill-1"
assert_rejected_no_sql "space" "hrms_restore_drill bad"
assert_rejected_no_sql "newline" $'hrms_restore_drill\nDROP DATABASE postgres'
assert_rejected_no_sql "sql_injection_single_quote" "hrms_restore_drill'; DROP DATABASE hrms_prod; --"
assert_rejected_no_sql "sql_injection_double_quote" 'hrms_restore_drill"; DROP DATABASE postgres; --'
assert_rejected_no_sql "suffix_too_long_41" "hrms_restore_drill_$(printf 'a%.0s' {1..41})"
assert_rejected_no_sql "trailing_underscore_empty" "hrms_restore_drill_"$'\t'
assert_rejected_no_sql "matches_custom_protected_db" "hrms_restore_drill_prod" "postgresql://u:p@127.0.0.1:5432/postgres" "hrms_restore_drill_prod"
assert_rejected_no_sql "matches_custom_maint_db" "hrms_restore_drill_maint" "postgresql://u:p@127.0.0.1:5432/hrms_restore_drill_maint"

# 2. Cleanup-trap scoping test: valid drill DB + failing decryption must invoke psql ONLY
#    with -v drill_db=hrms_restore_drill_sec01 and native :'drill_db'/:"drill_db" quoting.
: > "$PSQL_LOG"
set +e
PATH="${BIN_DIR}:${PATH}" \
  BACKUP_FILE="$DUMMY_BACKUP" \
  PG_ADMIN_URL="postgresql://u:p@127.0.0.1:5432/postgres?sslmode=disable" \
  DRILL_DB="hrms_restore_drill_sec01" \
  AGE_IDENTITY_FILE="$DUMMY_KEY" \
  bash "$SCRIPT_PATH" >/dev/null 2>&1
rc=$?
set -e

if [[ $rc -eq 0 ]]; then
  echo "FAIL [cleanup_on_decrypt_failure]: expected non-zero exit when decryption fails" >&2
  FAILED=$((FAILED + 1))
else
  # Every psql call must bind drill_db=hrms_restore_drill_sec01 and never interpolate any protected DB name
  BAD_CALLS="$(grep -E '^ARGS:' "$PSQL_LOG" | grep -v 'drill_db=hrms_restore_drill_sec01' || true)"
  UNQUOTED_DROP="$(grep -E 'DROP DATABASE' "$PSQL_LOG" | grep -v 'DROP DATABASE IF EXISTS :"drill_db";' || true)"
  UNQUOTED_TERM="$(grep -E 'datname =' "$PSQL_LOG" | grep -v "datname = :'drill_db'" || true)"
  if [[ ! -s "$PSQL_LOG" ]]; then
    echo "FAIL [cleanup_on_decrypt_failure]: expected cleanup psql calls" >&2
    FAILED=$((FAILED + 1))
  elif [[ -n "$BAD_CALLS" || -n "$UNQUOTED_DROP" || -n "$UNQUOTED_TERM" ]]; then
    echo "FAIL [cleanup_on_decrypt_failure]: unsafe psql invocation detected:" >&2
    cat "$PSQL_LOG" >&2
    FAILED=$((FAILED + 1))
  else
    DROP_COUNT="$(grep -c 'DROP DATABASE IF EXISTS :"drill_db";' "$PSQL_LOG")"
    if [[ "$DROP_COUNT" -lt 2 ]]; then
      echo "FAIL [cleanup_on_decrypt_failure]: expected pre-create + EXIT cleanup drops (got $DROP_COUNT)" >&2
      FAILED=$((FAILED + 1))
    else
      echo "PASS [cleanup_on_decrypt_failure]: exit=$rc, all SQL used :'drill_db'/:\"drill_db\" for hrms_restore_drill_sec01 only (drops=$DROP_COUNT)"
      PASSED=$((PASSED + 1))
    fi
  fi
fi

# 3. Direct validation test: manifest/checksum failure BEFORE DB provisioning must perform 0 psql calls
BAD_SHA="${TMP_DIR}/bad.sha256"
printf '0000000000000000000000000000000000000000000000000000000000000000  dummy.pgdump.age\n' > "$BAD_SHA"
: > "$PSQL_LOG"
set +e
PATH="${BIN_DIR}:${PATH}" \
  BACKUP_FILE="$DUMMY_BACKUP" \
  SHA_FILE="$BAD_SHA" \
  PG_ADMIN_URL="postgresql://u:p@127.0.0.1:5432/postgres" \
  DRILL_DB="hrms_restore_drill_chk01" \
  AGE_IDENTITY_FILE="$DUMMY_KEY" \
  bash "$SCRIPT_PATH" >/dev/null 2>&1
rc=$?
set -e
if [[ $rc -ne 0 && ! -s "$PSQL_LOG" ]]; then
  echo "PASS [bad_checksum_no_sql]: exit=$rc, 0 psql calls"
  PASSED=$((PASSED + 1))
else
  echo "FAIL [bad_checksum_no_sql]: expected non-zero exit with 0 psql calls (exit=$rc)" >&2
  FAILED=$((FAILED + 1))
fi

echo "SUMMARY: passed=$PASSED failed=$FAILED"
[[ $FAILED -eq 0 ]]
