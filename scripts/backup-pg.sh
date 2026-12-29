#!/usr/bin/env bash
# Daily authenticated-encrypted PostgreSQL backup script for Swadesh HRMS.
# Requires gpg (OpenPGP AEAD/MDC) or age; public key MUST live outside Git & outside backup dir.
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

cleanup() {
  if [[ -f "$PART_FILE" ]]; then
    rm -f "$PART_FILE"
  fi
}
trap cleanup EXIT

if [[ "$BACKUP_ENCRYPT_TOOL" == "age" ]]; then
  pg_dump --format=custom --no-owner --no-acl "$DATABASE_URL" | age -r "$AGE_RECIPIENT" -o "$PART_FILE"
else
  pg_dump --format=custom --no-owner --no-acl "$DATABASE_URL" | gpg --batch --yes --encrypt --trust-model always -r "$GPG_RECIPIENT" -o "$PART_FILE"
fi

chmod 600 "$PART_FILE"
mv "$PART_FILE" "$FINAL_FILE"
sha256sum "$FINAL_FILE" > "$SHA_FILE"
chmod 600 "$SHA_FILE"
trap - EXIT

echo "Encrypted backup completed: $FINAL_FILE"
echo "Checksum written: $SHA_FILE"
