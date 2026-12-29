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

### Recorded Phase 7 Restore Drill Evidence (2026-12-29)
- **Method:** `pg_dump --format=custom` of `hrms_dev` inside `swadeshhrms-postgres-1`, authenticated encryption with **Node.js `v24.20.0` built-in `crypto` AES-256-GCM** (random 256-bit key stored strictly outside the archive and outside Git, 96-bit random IV, 128-bit auth tag), companion `.sha256` checksum, restore into isolated ephemeral database `hrms_restore_drill`. *(Linux host ops use `age`/`gpg` via `scripts/backup-pg.sh` & `scripts/verify-restore-pg.sh` because `age`/`gpg`/`openssl` binaries are not installed on this Windows workstation.)*
- **Backup sizes & checksums:** Plaintext `126,919` bytes (`PLAIN_SHA256`: `1ecbbbe36c094add1349f4ca11f549137c3557a56d36d87b9a7424d38f256013`), encrypted `126,947` bytes (+28 B IV/tag, `ENC_SHA256`: `dc0f3c7c7273156c0ac07bba9ac74a84c236445280b0e9de8062d38eaf91a9a3`).
- **Tamper test:** Flipping 1 byte of ciphertext caused AES-256-GCM decryption to fail (`Error: Unsupported state or unable to authenticate data`) — **PASS**.
- **Pre-restore checksum & round-trip:** `CHECKSUM_MATCH=True`, `ROUNDTRIP_PLAINTEXT_MATCH=True` — **PASS**.
- **Isolated restore parity (`hrms_dev` vs `hrms_restore_drill`):** **`26/26` tables matched (`MISMATCHES=0`)**:
  - `_prisma_migrations`: 7=7, `users`: 1=1, `departments`: 1=1, `locations`: 1=1, `leave_types`: 4=4, `attendance`: 12=12, `files`: 5=5, `notifications`: 5=5, `salary_structures`: 1=1, `settings`: 21=21, `audit_logs`: 266=266, and all other 15 tables `0=0`.
- **Cleanup:** `hrms_restore_drill` dropped and all temporary dump/ciphertext/key files deleted (`TEMP_REMOVED=True`).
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
