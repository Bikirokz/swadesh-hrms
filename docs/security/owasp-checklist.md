# Swadesh HRMS — OWASP Top 10:2021 Security Checklist (Phase 7)

> **Baseline:** OWASP Top 10:2021 (`A01:2021`–`A10:2021`)  
> **Verification Date:** 2026-12-29  
> **Scope:** Modular-monolith NestJS API (`apps/api`), Next.js Web (`apps/web`), Flutter Android (`apps/mobile`), Docker Compose infra (`postgres`, `redis`, `minio`, `mailpit`), and production dependency tree (`pnpm audit --prod`).  
> **Status Legend:** `PASS` (verified with executed evidence) · `CONCERNS` (mitigated/triaged; follow-up ADR recommended before GA) · `FAIL` · `NOT APPLICABLE`

---

## 1. Summary Matrix (A01–A10:2021)

| ID | Category | Status | Summary & Executed Evidence |
| --- | --- | --- | --- |
| **A01** | Broken Access Control | **PASS** | Global `JwtAuthGuard` + `RolesGuard`; all 18 Section 2.1 permission rows verified in `apps/api/test/integration/phase7-security-matrix.e2e-spec.ts` (`PASS`, `14.189 s`) plus `phase1`–`phase7` E2E suites (`9/9` suites, `41/41` tests PASS). Verified: Employee/Manager `403` on HR dashboard & HR-only reports; Manager `T` scoping on `department-wise`, `monthly-summary`, `attendance`, `leave`, `non-working-day-punches` (JSON + CSV/XLSX); non-report `user_id` filtered out; Employee/Manager `403` on employee documents; Admin `AGGREGATES_ONLY` on payroll summary (zero `items`); Admin/other Employee `403` on payslips; `/files/:id/url` blocks `PAYSLIP` & `PAYOUT_EXPORT` (`403`); self-deactivation blocked (`409`); no approval self-decision. |
| **A02** | Cryptographic Failures | **PASS** | Argon2id password hashing; HMAC/random-salt OTP & refresh token hashing; AES-256-GCM bank account encryption (`BANK_ENCRYPTION_KEY` 32-byte key); TLS-ready reverse-proxy config; private MinIO/S3 bucket with SSE-S3; authenticated-encrypted DB backup drill verified with Node.js `v24.20.0` AES-256-GCM (`TAMPER_REJECTED=true`, `CHECKSUM_MATCH=True`, `26/26` table parity). Production secrets excluded from Git; `key.properties`/keystores untracked. |
| **A03** | Injection | **PASS** | Prisma parameterized queries across all modules (no string-concatenated SQL; raw locks use `$queryRaw` tagged templates); `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`; strict Zod/class-validator DTOs; HTML escaping in `payslip-template.util.ts`; **CSV/XLSX formula-injection neutralization** (`=`, `+`, `-`, `@`, `\t`, `\r` prefixed with `'` and written as plain strings never formulas) verified in `phase2`, `phase3`, `phase6`, `phase7` E2E & unit tests; **restore drill SQL-injection hardening** in `scripts/verify-restore-pg.sh` (strict `DRILL_DB` allowlist + protected-DB blocklist + `psql` native `:'drill_db'`/`:"drill_db"` heredoc quoting, verified **`18/18` PASS** in `scripts/test-verify-restore-pg.sh`). |
| **A04** | Insecure Design | **PASS** | Server-authoritative UTC timestamps for attendance/punches; server-side geofence/mock/accuracy/freshness checks; integer-paise `BigInt` payroll math with `Number.isSafeInteger()`; atomic row locks (`SELECT ... FOR UPDATE`) preventing leave double-spend, approval double-decisions, payroll lock races, and reimbursement double-pay; `OQ-12` Option A immutable source-snapshot adjustments; negative-net employees excluded from bank payout exports & mark-paid; zero-delta `PAID_DAYS` placeholder lock blocker; `HR↔ADMIN` approval routing with no auto-approval. |
| **A05** | Security Misconfiguration | **PASS** | Explicit `cors` origin restriction (`WEB_ORIGIN`), `cookie-parser` with `httpOnly`/`sameSite` cookies, non-debug Android release signing enforcement (no `signingConfigs.debug` fallback in `apps/mobile/android/app/build.gradle`), pinned Docker image versions, `minio-init` private bucket policy, `DEV_ONLY` / `0,0` production coordinate safeguard in `prod-init.ts`, explicit `--confirm-production-init` gate. Live container HTTP checks confirm all protected routes return `401` unauthenticated. |
| **A06** | Vulnerable and Outdated Components | **CONCERNS** | `pnpm audit --prod --json` (2026-12-29): **`critical: 0`, `high: 11`, `moderate: 21`, `low: 1`, `info: 0`**. No silent dependency upgrades were performed (Section 18.5 ADR-before-installation/upgrade rule). See **Section 2** below for full triage. Most high findings are transitive build/CLI-time (`postcss` via `next`, `deepmerge-ts`/`effect` via `prisma`), unused code paths (`unzipper` in write-only `exceljs`), or `nodemailer` (scheduled for ADR-gated upgrade before Production GA). |
| **A07** | Identification and Authentication Failures | **PASS** | Short-lived JWT access tokens + rotating refresh tokens with reuse detection & family revocation; forced first-login password change; password-policy enforcement; Redis-backed auth/OTP rate limiting; OTP expiry & attempt limits; session invalidation on deactivation (`401` for deactivated leavers in `phase6.e2e-spec.ts`). |
| **A08** | Software and Data Integrity Failures | **PASS** | `pnpm install --frozen-lockfile` in Docker builds; exact `packageManager` pin (`pnpm@10.11.0`); forward-only versioned Prisma migrations (`0001`–`0007`) verified against clean and existing DBs; tamper-detection test on encrypted backup archive (`TAMPER_REJECTED=true`); `.sha256` checksum check prior to DB restore; **disguised `.exe` renamed `.pdf` rejected (`422`)** via magic-byte validation (`phase7-security-matrix.e2e-spec.ts`). |
| **A09** | Security Logging and Monitoring Failures | **PASS** | Structured JSON `AppLoggerService` with correlation IDs; immutable `audit_logs` covering auth, RBAC denials, attendance punches/corrections, approvals, documents, exports (`REPORT_EXPORTED`), payroll locks/overrides, payouts, payslips, and settings; `DevMessageGatewayService` logs only email domain (`toDomain`) and subject, never OTPs or secrets; no storage keys/URLs or credentials leaked in `GET /reports/reimbursements`, `GET /reports/leave`, or CSV import responses. |
| **A10** | Server-Side Request Forgery (SSRF) | **PASS** | **Live loopback probe inside `swadeshhrms-api-1` (`Chromium 142.0.7444.59`)** on 2026-12-29 passed HTML containing `<script>fetch('http://127.0.0.1:<port>/from-js')</script>`, `<img src="http://127.0.0.1:<port>/ssrf-img.png"/>`, `<iframe src="http://127.0.0.1:<port>/ssrf-iframe">`, `<iframe src="file:///etc/passwd">`, `<link href="http://127.0.0.1:<port>/ssrf.css">`, and `<object data="file:///etc/hostname">` into `PayslipPdfService.renderHtmlToPdfBuffer()`. **Result:** `pdfMagic: "%PDF-"`, `pdfBytes: 13047`, **`loopbackHits: 0`**, `hitPaths: []`, `containsLeakMarker: false`, `containsJsExecuted: false`, `containsRootPasswd: false`, `PAYSLIP_CHROMIUM_CLOSED`. No user-supplied outbound URL fetch endpoints exist in the API. |

---

## 2. A06:2021 — Production Dependency Audit Triage (`pnpm audit --prod --json`)

Run date: **2026-12-29** · Totals: **`critical: 0`, `high: 11`, `moderate: 21`, `low: 1`, `info: 0`**

### High Severity (11 advisories — triaged; no silent upgrades)

| Package | Advisory | Patched | Dependency Path | Risk / Exposure Assessment & Action |
| --- | --- | --- | --- | --- |
| `nodemailer` (5) | `GHSA-rcmh-qjqh-p98v`, `GHSA-p6gq-j5cr-w38f`, `GHSA-2x7j-588g-ccc2`, `GHSA-v53p-9fqp-m79j`, `GHSA-r7g4-qg5f-qqm2` | `>=7.0.11`–`>=10.0.6` | `apps/api > nodemailer` | **Direct dep.** Used via SMTP adapter (dev Mailpit; prod SMTP). API never passes untrusted `raw` options or OAuth2 tokens. **Action:** Open ADR prior to Production GA to upgrade `nodemailer` to patched major version (`>=10.x`) and re-verify Mailpit/SMTP E2E. |
| `postcss` (2) | `GHSA-6g55-p6wh-862q`, `GHSA-r28c-9q8g-f849` | `>=8.5.12`, `>=8.5.18` | `apps/web > next > postcss` | **Build-time only** inside Next.js compiler; processes trusted repo CSS, never user CSS. **Action:** Upgrade with next approved `next` patch cycle. |
| `deepmerge-ts` (1) | `GHSA-ggr8-5vv4-36mx` | `>=8.0.0` | `apps/api > @prisma/client > prisma > @prisma/config > deepmerge-ts` | **CLI/config-time only** (`prisma` dev/migrate CLI). Not exposed to HTTP requests. **Action:** Track via Prisma upgrade ADR. |
| `effect` (1) | `GHSA-7589-6fvf-x4pw` | `>=3.22.1` | `apps/api > @prisma/client > prisma > @prisma/config > effect` | **CLI/config-time only** (`prisma`). Not exposed to HTTP requests. **Action:** Track via Prisma upgrade ADR. |
| `unzipper` (1) | `GHSA-2756-j7rr-9464` | `>=0.12.5` | `apps/api > exceljs > unzipper` | **Unused write-only path.** `ReportExporterService` strictly **writes** XLSX via `WorkbookWriter` and never parses/unzips uploaded XLSX files. **Action:** Revisit when `exceljs` updates transitive dep. |
| `zod` (1) | `GHSA-mrhx-c7xc-m3w5` | `>=4.6.6` | `apps/api > zod` | **Direct dep.** Mitigated by Express JSON payload size cap + NestJS validation pipes + bounded array/range DTOs (`report_max_range_days`). **Action:** Plan `zod` v4 migration ADR post-MVP or patch if backported. |

### Moderate & Low Severity (21 moderate, 1 low)

- `nodemailer` (16 moderate + 1 low) — resolved together by the planned `nodemailer` ADR upgrade.
- `postcss` (2 moderate) — build-time only via `next`.
- `cron-parser` (1 moderate, via `bullmq`) — only parses static internal cron strings (`0 5 * * *`, etc.), never user input.
- `semver` (1 moderate, via `bullmq`) — internal library version check only, never user input.
- `uuid` (1 moderate, via `exceljs`) — internal workbook generation only; no caller-supplied `buf`.

---

## 3. Resource-Exhaustion & Export Protection Verification

- **Row cap:** All CSV/XLSX exports (including Phase 6 `GET /reports/payroll/summary` and all 4 Phase 7 detail reports) pass `maxRows = await reportsService.getExportMaxRows()` (`report_export_max_rows`, default `50,000`) to `ReportExporterService`, rejecting overflows with **`422 EXPORT_TOO_LARGE`**.
- **Date-range cap:** All 4 Phase 7 v1.1 detail reports enforce `report_max_range_days` (`422`) and audit every export with `REPORT_EXPORTED`.
- **Streaming XLSX:** `ExcelJS.stream.xlsx.WorkbookWriter` with `useSharedStrings: false` (50,000-row benchmark recorded at `1,300`–`2,172 ms`, `+33.88 MB` heap).
- **Dashboard caching:** Optional 60 s Redis cache keyed by `hr-dashboard:<ADMIN|HR>:<tz>:<from>:<to>:<dept>` preventing role leakage across cache entries.
