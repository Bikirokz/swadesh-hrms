# Swadesh HRMS — Production Release & Backup Runbook

> **Status:** PREPARATION ONLY — **Actual production deployment and Google Play upload remain unauthorized** until the Project Owner explicitly approves release AND clears all open production blockers below.

---

## 1. Open Production Blockers (Must Clear Before Launch)
| Blocker | Status | Required Action |
| --- | --- | --- |
| **`OQ-11`** (Employee document & export retention/purge policy) | **OPEN** | Project Owner must approve statutory/company retention schedule. Soft-delete only; automated permanent purge remains **disabled**. |
| **`OQ-18`** (Production office coordinates & radius) | **OPEN** | Supply owner-approved `PROD_INIT_LOCATION_NAME`, `LAT`, `LNG`, `RADIUS_M` before running `prod-init.ts`. (`DEV_ONLY` / `0,0` is blocked.) |
| **Database backup retention policy** | **OPEN (separate from `OQ-11`)** | Owner must approve backup retention period before enabling any automated destructive backup pruning. |
| **Physical Android device walkthroughs** | **OPEN** | Verify `ADR-0006` camera/gallery/SAF PDF receipt capture, lost-data recovery, and Phase 6 payslip PDF Intent hand-off on a real Android device. |
| **Owner-controlled Android upload keystore** | **OPEN (for Play Store D2)** | Supply upload keystore strictly outside Git before building final Play Store upload AAB. Never sign Play releases with debug/test keys. |

## 2. Production Environment & Secrets Checklist
- Provide high-entropy secrets solely via secret manager (never `.env` in Git): `DATABASE_URL`, `REDIS_URL`, `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `JWT_ACCESS_SECRET` (≥ 32 chars), `JWT_REFRESH_SECRET` (≥ 32 chars), `BANK_ENCRYPTION_KEY` (64 hex chars / 32 bytes), `SMTP_*` / DLT SMS credentials, `WEB_ORIGIN` (HTTPS only).
- Private S3 bucket: block all public access, enable SSE-S3 / KMS encryption at rest.
- Reverse proxy: enforce TLS 1.2+/HTTPS, HSTS, restrict CORS to `WEB_ORIGIN`, disable access logs containing Authorization headers or query secrets.

## 3. Production Bootstrap Sequence (Authorized Operators Only)
1. Confirm `OQ-11`, `OQ-18`, and backup policy sign-offs are recorded.
2. Run `pnpm --filter @hrms/api prisma:migrate:deploy` against the target database.
3. Run `NODE_ENV=production PROD_INIT_LOCATION_NAME="..." PROD_INIT_LOCATION_LAT="..." PROD_INIT_LOCATION_LNG="..." PROD_INIT_LOCATION_RADIUS_M="..." SEED_ADMIN_PASSWORD="..." pnpm --filter @hrms/api prisma:prod-init -- --confirm-production-init`.
4. Verify `/api/v1/health` reports `postgres`, `redis`, `minio` up.
5. Sign in as `ADMIN001`, complete forced password change immediately, and rotate bootstrap credentials.

## 4. Authenticated-Encrypted Daily PostgreSQL Backups
Scripts: [backup-pg.sh](file:///d:/Projects/Swadesh%20HRMS/scripts/backup-pg.sh) & [verify-restore-pg.sh](file:///d:/Projects/Swadesh%20HRMS/scripts/verify-restore-pg.sh)

- **Encryption:** Authenticated encryption using **`age`** (preferred) or **`gpg`** (OpenPGP AEAD/MDC) — never unauthenticated AES-CBC.
- **Key separation:**
  - Public encryption key (`AGE_RECIPIENT` / `GPG_RECIPIENT`) provisioned **write-only** to the backup runner.
  - Private decryption identity stored **strictly outside Git and outside the backup archive** in an offline/secret-store vault with dual-custody recovery procedures.
- **Pipeline safety:** `set -euo pipefail`, `umask 077` (`0600` files), staging `*.part` file cleaned via `trap` on error, atomic `mv`, companion `.sha256` checksum generated and verified **before** decryption.
- **Schedule:** Configure daily cron/scheduler (UTC off-peak) uploading finalized `*.pgdump.{age|gpg}` + `.sha256` to a private encrypted off-host/S3 backup prefix.
- **Retention:** Governed by a **separate operational policy** (distinct from `OQ-11`). Automated destructive backup purging is **disabled** until owner approval.

### Recorded Phase 7 Restore Drill Evidence (2026-12-29 & 2026-12-31 PR #1 Revision)
- **Latest drill (2026-12-31, manifest-verified):** `pg_dump --format=custom --no-owner --no-acl` of `hrms_dev` (`127,981` B plaintext), authenticated encryption with **Node.js `v24.20.0` `crypto` AES-256-GCM** (`128,009` B ciphertext, +28 B IV/tag, external random key, `ENC_SHA256`: `7a4ce654b15b564bcec77849f7760956efdd9f4949239de995b320a5d0f9d178`), companion `.sha256` + non-PII `.manifest` + `.manifest.sha256` covering **all `32` `public` base tables** and **all `7` `_prisma_migrations`**.
- **Pre-restore & negative failure checks directly on `scripts/verify-restore-pg.sh` (Git Bash, `bash -n` syntax exit `0` for both scripts):**
  - Bad archive SHA-256 → exit `1` (`Archive SHA-256 mismatch`)
  - Missing manifest → exit `1` (`Required file not found`)
  - Bad manifest `BACKUP_SHA256` binding → exit `1` (`Manifest BACKUP_SHA256 does not match verified archive SHA-256`)
  - Bad manifest SHA-256 → exit `1` (`Manifest SHA-256 mismatch`)
  - Tampered ciphertext (1 byte flipped) → AES-256-GCM auth-tag failure (exit `1`)
  - Simulated table row-count mismatch (`users=999999`) → detected (`NEG_COUNT_MISMATCH_DETECTED=True`)
- **Isolated restore parity (`hrms_dev` vs `hrms_restore_drill`):** `ARCHIVE_CHK=True`, `MANIFEST_CHK=True`, `ROUNDTRIP_SHA_MATCH=True`, **`32/32` `public` base tables + `7/7` applied migrations matched (`FULL_MANIFEST_PARITY=True`)**.
- **Cleanup:** `DRILL_DB_LEFTOVER=0`, `TEMP_REMOVED=True`. *(Linux ops check with real `age`/`gpg` binaries remains required on the target backup host because neither `age` nor `gpg` is installed on this Windows workstation.)*
- **Restore script SQL-injection hardening (2027-01-01):** [verify-restore-pg.sh](file:///d:/Projects/Swadesh%20HRMS/scripts/verify-restore-pg.sh) validates `DRILL_DB` strictly (`^hrms_restore_drill(_[a-z0-9_]{1,40})?$`, ASCII, no whitespace/control chars) and blocks maintenance DB + built-in/configured `PROTECTED_DBS` **before** installing the `EXIT` trap or running any SQL. All `pg_terminate_backend`, `DROP DATABASE`, and `CREATE DATABASE` calls use `psql -v drill_db=... <<'SQL'` native `:'drill_db'` / `:"drill_db"` quoting (zero shell interpolation into SQL). Verified via [test-verify-restore-pg.sh](file:///d:/Projects/Swadesh%20HRMS/scripts/test-verify-restore-pg.sh) (**`18/18` PASS**, `0` `psql` calls on all 16 invalid/malicious/protected DB cases, cleanup scoped strictly to `hrms_restore_drill_sec01`) plus live PostgreSQL 16.8 quoted restore drill (**`LIVE_PARITY_MATCH=True`**, `32/32` tables, `7/7` migrations, `DRILL_DB_LEFTOVER=0`).
- **Retention note:** Separate operational DB backup retention policy remains **OPEN** (distinct from `OQ-11`). Automated destructive backup pruning remains disabled.

## 5. Android Release Build & Google Play Internal Testing Checklist
- **Deliverable 1 (Release Build Verification):** R8/ProGuard enabled (`minifyEnabled true`, `shrinkResources true`, `proguard-rules.pro`), verified with a non-debug signing key.
- **Deliverable 2 (Play Store Upload Readiness):** Create untracked `apps/mobile/android/key.properties`:
  ```properties
  storeFile=/absolute/path/to/owner-upload-keystore.jks
  storePassword=<secret>
  keyAlias=<alias>
  keyPassword=<secret>
  ```
  (Or export `ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` in protected CI secrets.)
  Run:
  ```bash
  cd apps/mobile
  flutter build appbundle --release
  jarsigner -verify -verbose -certs build/app/outputs/bundle/release/app-release.aab
  ```
- **Data Safety / Permissions:** Declare foreground-only location (`ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`). No background location, no broad storage permissions (`READ_EXTERNAL_STORAGE`/`READ_MEDIA_IMAGES`).
- **Rollout:** Upload to Google Play **Internal Testing** track only after explicit Project Owner authorization.

## 6. Rollback Procedure
- API/Web containers: redeploy prior immutable image tag (migrations are strictly forward-only and additive — never drop columns blindly).
- Database: restore latest checksum-verified authenticated-encrypted backup into a clean instance, verify row counts & `prisma migrate status`, and repoint traffic.
