# Progress

## Current phase: 6 – Payroll, Bank Payout Sheet & Payslips   Status: COMPLETE (`OQ-12` DECIDED, `ADR-0007` ACCEPTED & implemented 2026-12-29; all automated tests, real Docker Chromium PDF render, builds & Phase 0–6 E2E regression PASS; physical Android device walkthrough pending owner device test)

### Done (Phases 0–4 Owner Accepted / Closed; Phase 5 Complete; Phase 6 Complete)
- **Phase 6 Implementation & Verification (2026-12-29):**
  1. **Decisions & Governance:** Marked `docs/OPEN_QUESTIONS.md` `OQ-12` as **DECIDED (Option A)** and `docs/adr/ADR-0007-payslip-pdf-puppeteer.md` as **ACCEPTED** (`puppeteer-core` `26.3.0` exact in `apps/api` + Alpine `chromium` `142.0.7444.59` retaining `node:22.16.0-alpine3.22`). Added `docs/payroll-examples.md` with 6 exact integer-paise worked examples.
  2. **Shared Constants & Migration `0007`:** Added 15 Phase 6 `AUDIT_ACTIONS` and 4 `ERROR_CODES` (`PAYROLL_LOCK_BLOCKED`, `MISSING_SALARY_STRUCTURE`, `PAYOUT_VALIDATION_FAILED`, `PAYROLL_IMMUTABLE`) to `packages/shared/src/constants/index.ts`. Applied forward-only `0007_phase6_payroll_indexes_and_deductions` (`pf_monthly`, `esi_monthly`, `pt_monthly` `BIGINT NOT NULL DEFAULT 0` on `salary_structures` + 6 payroll/payout/reimbursement indexes; **no** `CHECK (paid_days_delta <> 0)` so Phase 2–4 placeholder markers remain valid). Verified on clean ephemeral DB `hrms_mig_p6_test` (`0001 → 0007`, dropped) and `hrms_dev`.
  3. **Payroll Backend (`apps/api/src/payroll/`):**
     - `payroll-calc.util.ts`: `BigInt` symmetric `roundHalfUpDiv`, integer hundredths `dayUnits`, Section 7.5 paid-day table, component proration, **OQ-12 Option A** `computePostLockPaidDaysAmount` (source snapshot & source calendar days), `net_pay = gross − total_deductions + reimbursements_added`, IFSC/bank payout validation, Indian currency words & formatting.
     - `bank-format.adapter.ts`: pluggable `BankFormatAdapter` + `DefaultCsvBankFormatAdapter` (UTF-8 BOM, Section 7.5 columns, formula-injection neutralization on text cells).
     - `PayrollService`, `SalaryStructuresController`, `PayrollController` (strictly `HR`-only per Section 2.1): versioned salary structures (immutable, duplicate → `409`), `DRAFT` run creation/recalculation with employment-period scope (includes `INACTIVE`/soft-deleted leavers, excludes future joiners), pre-lock checks (hard blockers: missing salary structure, unresolved `0`-delta `PAID_DAYS` markers, missing source snapshot, out-of-range paid days; overrideable blockers: missed check-out, pending requests, negative net pay, invalid/missing bank), atomic lock transaction (`SELECT ... FOR UPDATE`, snapshots, adjustment single-application, optional reimbursement attachment), payout CSV export (excludes negative net & invalid bank), atomic `mark-paid` (rejects negative net, cascades linked reimbursements to `PAID`).
  4. **Payslip PDF & Security (`apps/api/src/payslip/` + `files.controller.ts`):**
     - `payslip-template.util.ts` (self-contained offline HTML template, strict escaping, zero external resources) + `payslip-pdf.service.ts` (`puppeteer-core@26.3.0` via lazy native dynamic `import()`, JS disabled, request interception aborting non-`data:`/`about:blank` requests, direct `Buffer` output, concurrency `1`).
     - `PayslipService` (BullMQ `payslip-pdf` queue with `concurrency: 1`, `PS-YYYYMM-<employee_code>`, private SSE-S3 `PAYSLIP` storage, `LOCKED → PUBLISHED`, in-app + push + best-effort `MessageGateway` email), `GET /payslips` (own only), `GET /payslips/:id/download` (owner/HR only, ≤ 300s signed URL, `403` for Admin/other employees).
     - Hardened `GET /files/:id/url` to return `403 FORBIDDEN` for `FilePurpose.PAYSLIP` and `FilePurpose.PAYOUT_EXPORT`.
  5. **Payroll Summary Report (`apps/api/src/reports/phase6-reports.controller.ts`):** `GET /reports/payroll/summary?month&year&department_id&format=json|csv|xlsx` (`HR` full + dept totals; `ADMIN` `AGGREGATES_ONLY` with zero per-employee rows; `DRAFT` labelled `isProvisional: true`; reconciles to stored `payroll_items`).
  6. **OpenAPI & Clients (`packages/shared`):** Exported `openapi/openapi.json`, regenerated TS (`schema.d.ts`, `91.9ms`) and Dart (`hrms_api_client`, `build_runner`: `24 outputs (146 actions)` in `5.3s`).
  7. **Web & Android UI:** Web `/salary-structures`, `/payroll`, `/payroll/[id]` wizard, `/reports/payroll`, `/payslips` + `AppShell` role-gated nav links; Android `PayslipsScreen` (offline metadata cache, Indian formatting, zero unapproved Dart dependencies — native Kotlin `MethodChannel` in `MainActivity.kt` launches signed PDF URL via `Intent.ACTION_VIEW`), wired into `app_router.dart`, `ProfileScreen`, and `HomeScreen` + widget test.
  8. **Verification & Evidence (all executed 2026-12-29):**
     - `pnpm lint` (`@hrms/shared`, `@hrms/api`, `@hrms/web`): exit `0`
     - `@hrms/shared test`: `5/5` PASS
     - `@hrms/web test`: `1/1` PASS
     - `@hrms/api test`: **`9/9` suites, `48/48` tests PASS** (incl. `phase6-payroll-calc.spec.ts` reproducing all 6 `docs/payroll-examples.md` examples to the exact paise + 50k XLSX bench `2,172 ms`)
     - `pnpm test:e2e` (real Docker Postgres + Redis + MinIO): **`7/7` suites (`phase0`–`phase6`), `35/35` tests PASS (`36.714 s`)** — covers RBAC (`403` for Admin/Manager/Employee on HR-only routes), mid-month joiner & `INACTIVE` leaver scope & future joiner exclusion, duplicate run (`409`), `DRAFT` provisional summary & Admin `AGGREGATES_ONLY` (no `items`), override requirement on negative net, reimbursement attachment + manual mark-paid `409`, locked immutability (`409`), payout CSV excluding negative net & invalid IFSC, `/files/:id/url` blocking `PAYOUT_EXPORT` & `PAYSLIP` (`403`), explicit negative-net mark-paid rejection (`422`), concurrent double mark-paid `[200, 409]`, linked reimbursement cascading to `PAID`, payslip ownership & IDOR (`403` active other/Admin, `401` deactivated leaver), zero-delta placeholder marker blocking lock, `OQ-12` Option A post-lock `+1.00` day valuation (`+166,667` paise from April ₹50k/30 snapshot, NOT May ₹60k), and CSV/XLSX summary export. Verified `0` leftover `P6%` users in `hrms_dev`.
     - `pnpm build` (`NODE_ENV` cleared): `@hrms/shared`, `@hrms/api`, `@hrms/web` (**31 routes** incl. `/payroll`, `/payroll/[id]`, `/payslips`, `/reports/payroll`, `/salary-structures`) exit `0`
     - **Real Docker Chromium PDF render test inside `swadeshhrms-api-1` (`Chromium 142.0.7444.59 Alpine Linux`):** full payslip HTML → `PDF_MAGIC=%PDF-`, `PDF_BYTES=80436`; SSRF/JS-disabled probe (`<script>throw 1</script><img src="http://127.0.0.1:9999/ssrf.png"/>`) → `SSRF_TEST_MAGIC=%PDF- BYTES=4929`; clean shutdown `PAYSLIP_CHROMIUM_CLOSED`.
     - `flutter analyze --no-pub --suppress-analytics`: `No issues found! (ran in 2.4s)`
     - `flutter test --no-pub --suppress-analytics`: **`17/17` All tests passed!** (incl. `PayslipsScreen`)
     - `flutter build apk --debug --no-pub --suppress-analytics`: `apps/mobile/build/app/outputs/flutter-apk/app-debug.apk` (`77.7s`)
     - Docker Compose rebuild: all 6 long-running containers `(healthy)` (`api`, `web`, `postgres`, `redis`, `minio`, `mailpit`), `minio-init` `Exited (0)`.
     - Live HTTP checks: `GET /api/v1/health` → `200`; unauth `/salary-structures`, `/payroll/runs`, `/payslips`, `/reports/payroll/summary?month=4&year=2029` → all `401`; Web `/login`, `/payroll`, `/salary-structures`, `/payslips`, `/reports/payroll` → all `200`.
     - Physical Android device walkthrough: **NOT PERFORMED** (`adb` not present on host; no device/emulator attached).
- Phase 0 – Foundation completed and verified (branch `phase-0-foundation`).
- Phase 1 – Authentication, User Administration, Employee Profiles, Onboarding and Document Management completed, verified, and accepted by Project Owner (2026-12-22).
- `docs/plans/phase-2.md` **APPROVED** (2026-12-22).
- `docs/adr/ADR-0005-xlsx-export-library.md` formally **ACCEPTED** (2026-12-22); `OQ-15` marked **DECIDED** in `docs/OPEN_QUESTIONS.md`.
- Installed **only `exceljs` (`^4.4.0`)** in `apps/api` (no `@types/exceljs`; lockfile updated).
- **Shared Package (`packages/shared`):** Added 6 Phase 2 `AUDIT_ACTIONS` (`ATTENDANCE_CHECK_IN`, `ATTENDANCE_CHECK_OUT`, `ATTENDANCE_PUNCH_REJECTED`, `ATTENDANCE_CORRECTED`, `USER_LOCATIONS_UPDATED`, `REPORT_EXPORTED`).
- **Database Migration (`0003_phase2_attendance_indexes`):** Forward-only migration adding `attendance_date_status_idx` (`attendance(date, status)`). Verified on both existing `hrms_dev` (`ADMIN001` intact, index confirmed via `pg_indexes`) and a clean ephemeral database (`0001_init` → `0002_phase1_auth_and_files` → `0003_phase2_attendance_indexes`).
- **Backend Modules (`apps/api/src/`):**
  - `attendance/geofence.util.ts`: Haversine distance, multi-location matching, unrounded `computeWorkedMinutes`, `classifyWorkedMinutes`, calendar classification precedence (`HOLIDAY` > `WEEKOFF` [baseline/swap] > `LEAVE`), `isWithinEmploymentPeriod` (`OQ-17`), `computeAttendancePercentage` (`OQ-14`), month/date-range helpers.
  - `attendance/play-integrity.interface.ts`: `PlayIntegrityVerifier` adapter (`NoopPlayIntegrityVerifier` default).
  - `attendance/attendance.service.ts` & `attendance.controller.ts`: `POST /attendance/check-in`, `POST /attendance/check-out` (server-side consent, `allow_web_attendance`, `NOT_EMPLOYED_ON_DATE`, `is_mock`, `accuracy_m <= max_accuracy_m`, `captured_at` ±2m freshness, Haversine against `primary_location ∪ user_locations`, server UTC time authority, single punch pair per company-local date, `worked_on_non_working_day` flag, `ATTENDANCE_PUNCH_REJECTED` audit without writing rows), `GET /attendance/today`, `GET /attendance?from&to`, `GET /attendance/summary?month`, `GET /attendance/team` (Manager direct reports only), `PATCH /attendance/:id/correct` (HR/Admin, mandatory reason, `source = ADMIN_CORRECTION`, locked-payroll `payroll_adjustments` safeguard, `ATTENDANCE_CORRECTED` audit).
  - `attendance/attendance-nightly.service.ts`: BullMQ `attendance-nightly` queue/worker scheduled at `00:05` company-local tz (idempotent `processDate(targetDateStr)` handling `HOLIDAY`/`WEEKOFF`/`LEAVE`/`ABSENT`, missed check-out → `HALF_DAY`, completed pair threshold classification, skips `ADMIN_CORRECTION` rows; disabled under `NODE_ENV=test`).
  - `users`: added `GET /api/v1/users/:id/locations` (HR/Admin) and `PUT /api/v1/users/:id/locations` (Admin, audit-logged).
  - `reports/report-exporter.service.ts`: centralised CSV (UTF-8 BOM, RFC-4180, formula neutralisation) and XLSX (`ExcelJS.stream.xlsx.WorkbookWriter`, `useSharedStrings: false`, plain neutralised strings never formulas, 50,000-row cap → `422 EXPORT_TOO_LARGE`).
  - `reports/reports.service.ts` & `reports.controller.ts`: `GET /reports/attendance/monthly-summary` (Manager strictly scoped to direct reports even if another `user_id` is sent; finalised days only with `asOf`; `attendance_pct` per `OQ-14`) and `GET /reports/attendance/department-wise` (HR/Admin only; `Unassigned` fallback), all supporting `?format=json|csv|xlsx` with `REPORT_EXPORTED` audit.
- **OpenAPI & Generated Clients (`packages/shared`):** Exported updated `openapi/openapi.json`, regenerated TypeScript client (`schema.d.ts`, `65.7ms`), and regenerated Dart `hrms_api_client` (`build_runner`: `116 outputs (290 actions)`).
- **Web App (`apps/web`):** Added `apiFetchBlob`, sidebar links in `AppShell`, `/attendance`, `/attendance/team`, `/reports/attendance`, and `ExtraLocationsPanel` on `/employees/[id]`.
- **Android App (`apps/mobile`):** Added foreground-only permissions (`INTERNET`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION` — no `ACCESS_BACKGROUND_LOCATION`) in `AndroidManifest.xml`, `LocationService` (`geolocator` v13 `LocationSettings`), `HomeScreen`, `AttendanceScreen` (read-only offline cache via `FlutterSecureStorage`), `TeamAttendanceScreen`, and `MainShell`/`go_router` wiring.

### Known gaps / deferred (outside Phase 2 scope)
- `OQ-11` (retention/purge schedule) and `OQ-18` (production office coordinates) remain `OPEN` before production launch.
- Employee correction request workflow, Approval Engine, Holiday CRUD console, and `corrections-summary` remain cleanly scoped to **Phase 3**.
- Remote GitHub Actions CI run pending repository remote push; all CI steps verified green locally.
- Interactive emulator/browser walkthrough not executed in this headless run.

### Phase 2 Acceptance Criteria Verification Evidence
1. **Check-in rejected (no row written) when location off, inaccurate, mocked, stale, or outside radius** – **PASS** (`phase2.e2e-spec.ts`: `is_mock: true`, `accuracy_m: 51`, stale `captured_at` > 2m, and outside-radius punch each return `422 LOCATION_VERIFICATION_FAILED` with zero DB row written; Android `HomeScreen` blocks check-in when GPS/permission unavailable).
2. **Server time authoritative (forged phone clock ignored)** – **PASS** (`phase2.e2e-spec.ts`: check-in sent with `captured_at` 90s in the past stored server UTC receive time).
3. **Weekly and monthly views match DB** – **PASS** (`phase2.e2e-spec.ts` + Web `/attendance` built + Flutter `AttendanceScreen` widget test passing).
4. **HR fixes missed check-out via `PATCH /attendance/:id/correct` (mandatory reason, audit-logged)** – **PASS** (`phase2.e2e-spec.ts`: Employee/Manager get `403`; HR updates missed check-out to 540 min → `missedCheckOut: false`, `status: PRESENT`, `source: ADMIN_CORRECTION`).
5. **Unit tests for Haversine and worked-minute thresholds** – **PASS** (`phase2-geofence-reports.spec.ts`: `479` → `HALF_DAY`, `480` → `PRESENT`, `239` → `ABSENT`, `240` → `HALF_DAY`, Haversine boundary + multi-location match).
6. **Monthly-summary counts equal `GET /attendance?from&to`; department-wise totals equal sum of employees** – **PASS** (`phase2.e2e-spec.ts` reconciliation assertions).
7. **`attendance_pct` matches Section 7.6 formula on 3 hand-computed cases** – **PASS** (`phase2-geofence-reports.spec.ts`: `86.36%`, `25%`, `0%`).
8. **Punch before `date_of_joining` / after `date_of_exit` returns `NOT_EMPLOYED_ON_DATE` and writes no row** – **PASS** (`phase2.e2e-spec.ts`: future joiner check-in returns `422 NOT_EMPLOYED_ON_DATE`; unit test covers both joining and exit bounds).
9. **Manager report & team view strictly scoped to direct reports; `403` on `department-wise`** – **PASS** (`phase2.e2e-spec.ts`: Manager passing non-report `user_id` gets `[]` on `monthly-summary` and `403` on `/attendance/team`; Manager/Employee get `403` on `department-wise`).
10. **CSV neutralises leading `=` and writes `REPORT_EXPORTED`; XLSX export works via `exceljs` `WorkbookWriter` (50k row tested)** – **PASS**:
    - `phase2.e2e-spec.ts`: CSV output contains `'=Formula Emp`; XLSX returns valid `PK` binary bytes; `REPORT_EXPORTED` audit count >= 2.
    - `phase2-geofence-reports.spec.ts`: XLSX round-trip confirms plain neutralised string cells (`'=1+1`, `formula === undefined`); `50,001` rows rejected.
    - **Real 50,000-row streaming benchmark:** `[XLSX_50K_BENCH] rows=50000 bytes=1901937 elapsedMs=1300 heapDeltaMb=33.34`.
11. **OpenAPI + TS/Dart clients regenerated; lint, unit, E2E, builds, Flutter analyze/test/APK, and Docker stack green** – **PASS**:
    - `pnpm lint` (`@hrms/shared`, `@hrms/api`, `@hrms/web`): exit `0`
    - `pnpm test` (`@hrms/shared` `5/5`, `@hrms/api` `5/5` suites, `22/22` tests): PASS
    - `pnpm --filter @hrms/web test`: `1/1` PASS
    - `pnpm test:e2e` (real Docker Postgres/Redis/MinIO): `3/3` suites (`phase0`, `phase1`, `phase2`), `17/17` tests PASS (`31.93 s`)
    - `pnpm build` (`@hrms/shared`, `@hrms/api`, `@hrms/web` 17 routes): exit `0`
    - `flutter analyze --no-pub --suppress-analytics`: `No issues found! (1.6s)`
    - `flutter test --no-pub --suppress-analytics`: `5/5` tests PASS
    - `flutter build apk --debug --no-pub --suppress-analytics`: built `apps/mobile/build/app/outputs/flutter-apk/app-debug.apk` (`50.8s`)
    - Live Docker Compose stack (`docker compose ps -a`): all 6 long-running containers `(healthy)` (`postgres`, `redis`, `minio`, `mailpit`, `api`, `web`), `minio-init` `Exited (0)`.
    - Live HTTP checks: `GET /api/v1/health` → `200`, Web `/login`, `/attendance`, `/attendance/team`, `/reports/attendance` → all `200`, unauth `/api/v1/attendance/today` & `/api/v1/reports/attendance/monthly-summary?month=2026-12` → `401`.

### Decisions taken
- 2026-12-18 – Approved `docs/plans/phase-0.md` and `ADR-0001`, `ADR-0002`, `ADR-0003` – Project Owner.
- 2026-12-18 – Used pinned `coollabsio/minio:RELEASE.2025-10-15T17-29-55Z` and `POSTGRES_HOST_PORT=5433` in local `.env`.
- 2026-12-21 – Approved `docs/plans/phase-1.md`, accepted `ADR-0004`, completed & verified Phase 1.
- 2026-12-22 – Accepted Phase 1 as COMPLETE, approved `docs/plans/phase-2.md`, accepted `ADR-0005` (`exceljs`, resolving `OQ-15`), completed & verified Phase 2 end-to-end.
- 2026-12-22 – Approved `docs/plans/phase-3.md` (`PushGateway` uses `NoopDevPushGateway`; zero Firebase dependencies added) and completed Steps 1–10 end-to-end.
- 2026-12-22 – **Phase 3 OWNER ACCEPTED / CLOSED** by Project Owner based on recorded evidence below.
- 2026-12-22 – Approved `docs/plans/phase-4.md` (with `AttendanceSource.APP` synthetic row lifecycle correction) and completed Steps 1–6 end-to-end.
- 2026-12-22 – **Phase 4 OWNER ACCEPTED / CLOSED** by Project Owner based on recorded evidence below.
- 2026-12-22 – Approved `docs/plans/phase-5.md` (no category spend caps, 5 default categories, approver reduction with mandatory remark). Completed API, Reports, OpenAPI/TS/Dart clients, Web UI, Android views, and full Phase 0–5 verification.
- 2026-12-22 – **`ADR-0006-mobile-file-capture.md` ACCEPTED** by Project Owner. Installed only `image_picker: ^1.1.2` (resolved `1.1.2`) and `file_picker: ^8.1.4` (resolved `8.3.2`) in `apps/mobile`, implemented native camera/gallery/PDF receipt capture and `retrieveLostData()` recovery in `ReimbursementsScreen`, verified permissions/analyze/tests/APK build.

### Phase 5 Implementation Summary (Steps 1–7 + ADR-0006 Complete)
1. **ADR-0006, Constants & Migration `0006`:** Prepared `docs/adr/ADR-0006-mobile-file-capture.md` (`PROPOSED`); did **not** install `image_picker` or `file_picker`. Added `REIMBURSEMENT_CATEGORIES` and 11 `REIMBURSEMENT_*` `AUDIT_ACTIONS` to `packages/shared/src/constants/index.ts`. Applied forward-only `0006_phase5_reimbursement_indexes` (`reimbursement_items_claim_id_idx`, `reimbursement_items_bill_file_id_idx`, `reimbursement_claims_status_paid_idx`) and verified on `hrms_dev` (7 indexes confirmed via `pg_indexes`) and clean ephemeral DB `hrms_mig_p5_test` (`0001 → 0006`, dropped).
2. **Reimbursement Backend (`apps/api/src/reimbursement/`):**
   - `reimbursement.util.ts`: `toSafePaise` (`BigInt` + `Number.isSafeInteger()` guard), `formatClaimNo`, `classifyPaymentRoute` (strictly distinguishing `unpaid`, `manual`, `payroll`), `paiseToExactDecimal`, `validateReductionAmount`.
   - `ReimbursementService` + `ReimbursementController` + `ReimbursementModule` wired into `AppModule`. Transaction-scoped PostgreSQL advisory lock (`pg_advisory_xact_lock(hashtext('RB-' || ym))`) for concurrency-safe `RB-YYYYMM-####` numbering. Reuses existing `POST /api/v1/files` (`REIMBURSEMENT_BILL`), existing `@Global()` `ApprovalsService` (`REIMBURSEMENT: [MANAGER, ADMIN]`), SHA-256 duplicate-bill flagging, `original_amount` immutability, `PATCH /reimbursements/:id/items/:itemId/approve-amount` (mandatory remark on reduction), guarded `GET /reimbursements/:id/items/:itemId/bill-url` (≤ 300s, does not loosen `/files/:id/url`), single & bulk atomic `mark-paid` (`SELECT ... FOR UPDATE`, `id ASC` ordering, `payroll_item_id IS NULL` guard), `PAID` immutability.
3. **Phase 5 Reports (`apps/api/src/reports/phase5-reports.controller.ts`):** `GET /reports/reimbursements/by-category` and `GET /reports/reimbursements/approved-vs-paid` (`HR`/`ADMIN` only, submission date = `approvals.created_at` in company TZ, excludes `DRAFT`/`REJECTED`/`CANCELLED`, integer paise in JSON, strict `unpaid` / `manual` / `payroll` breakdown with zero double-counting, CSV/XLSX via `ReportExporterService`).
4. **OpenAPI & Clients (`packages/shared`):** Exported `openapi/openapi.json`, regenerated TS (`schema.d.ts`, `84.1ms`) and Dart (`hrms_api_client`, `build_runner`: `15 outputs (108 actions)` in `5.4s`).
5. **Web UI (`apps/web`):** Added `formatInrPaise` in `src/lib/format.ts`, `AppShell` nav links, `/reimbursements` (create draft, add item with bill upload, submit, cancel, timeline, signed-URL view, duplicate badge), `/reimbursements/payouts` (HR/Admin bulk mark-paid), `/reports/reimbursements` (By Category & Approved vs Paid tabs + CSV/XLSX export), and `REIMBURSEMENT` summary formatting in `/approvals`.
6. **Android UI & Native Receipt Capture (`apps/mobile`, `ADR-0006` ACCEPTED):**
   - Installed only `image_picker: ^1.1.2` (resolved `1.1.2`; `image_picker_android: 0.8.12+12`, `image_picker_platform_interface: 2.10.1`) and `file_picker: ^8.1.4` (resolved `8.3.2`; `cross_file: 0.3.4+2`). Zero API/Web dependencies changed.
   - Added `ReceiptPickerService` (`apps/mobile/lib/features/reimbursements/receipt_picker_service.dart`): 5 MB cap, JPG/JPEG/PNG/PDF validation, `pickFromCamera`, `pickFromGallery`, `pickPdf` (SAF), `retrieveLostReceipt()` via `imagePicker.retrieveLostData()`.
   - Updated `ReimbursementsScreen` (`apps/mobile/lib/features/reimbursements/reimbursements_screen.dart`): `initState()` lost-data recovery banner, Add Expense Item form (`expense_date`, `category`, `description`, ₹ → integer paise), *Take Photo* / *Gallery* / *Pick PDF* buttons, attachment preview card (filename, type badge, size, Remove), Dio `onSendProgress` `LinearProgressIndicator` uploading to `POST /api/v1/files` (`purpose = REIMBURSEMENT_BILL`), duplicate-bill badge, item association (`POST /api/v1/reimbursements/:id/items`), item delete while `DRAFT`, Submit/Cancel Claim, `ApprovalTimeline`, and offline cache.
   - Merged debug manifest verified (`apps/mobile/build/app/intermediates/merged_manifests/debug/AndroidManifest.xml`): contains **only** `INTERNET`, `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION`, and `DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` — **no** `READ_EXTERNAL_STORAGE`, **no** `READ_MEDIA_IMAGES`, **no** `ACCESS_BACKGROUND_LOCATION`.
   - Expanded `RequestsHubScreen` (`Corrections | Week-off | Claims`) and added `'REIMBURSEMENT'` filter chip in `ApprovalsScreen`.
7. **Verification & Evidence:**
   - `pnpm lint` (`@hrms/shared`, `@hrms/api`, `@hrms/web`): exit `0`
   - `pnpm test`: `@hrms/shared` `5/5`, `@hrms/api` **`8/8` suites `37/37` tests PASS** (incl. `phase5-reimbursement.spec.ts` & 50k XLSX bench `2,205 ms`, `+36.95 MB` heap)
   - `pnpm --filter @hrms/web test`: `1/1` PASS
   - `pnpm test:e2e` (real Docker Postgres + Redis + MinIO): **`6/6` suites (`phase0`–`phase5`), `30/30` tests PASS (`71.256 s`)** — covers advisory-locked concurrent `RB-YYYYMM-####` numbering, real MinIO `REIMBURSEMENT_BILL` PNG upload + magic-byte rejection (`400`), duplicate SHA-256 flag, amount reduction validation (`400` without remark / over original), guarded signed URL (`200` owner/Manager, `403` unrelated), overview/history privacy (no storage keys/URLs), Manager-skipped path (`SUBMITTED → ADMIN → APPROVED`), concurrent double mark-paid `[200, 409]`, `PAID` immutability (`409`), `payroll_item_id IS NOT NULL` blocking manual/bulk mark-paid (`409`), exact paise report reconciliation (`unpaid` vs `manual` vs `payroll`), CSV formula neutralisation (`'=Formula Emp`), and negative RBAC (`403`). Confirmed `0` leftover `P5%` users in `hrms_dev`.
   - `pnpm build` (`NODE_ENV` cleared): `@hrms/shared`, `@hrms/api`, `@hrms/web` (**27 routes** incl. `/reimbursements`, `/reimbursements/payouts`, `/reports/reimbursements`) exit `0`
   - `dart run build_runner build --delete-conflicting-outputs` (mobile): clean (`0` outputs needed after picker-only edit)
   - `flutter analyze --no-pub --suppress-analytics`: `No issues found! (ran in 1.9s)`
   - `flutter test --no-pub --suppress-analytics`: **`16/16` PASS** (`11` existing `widget_test.dart` + `5` new `receipt_picker_test.dart` covering JPG/JPEG/PNG/PDF validation, unsupported/empty/>5 MB rejection, `retrieveLostData()` recovery, camera/gallery/PDF selection & cancel/remove & upload/item association, and validation/upload failure handling)
   - `flutter build apk --debug --no-pub --suppress-analytics`: `apps/mobile/build/app/outputs/flutter-apk/app-debug.apk` (`175,023,459` bytes, `61.0s`)
   - Docker Compose rebuild (`docker compose build api web` → `docker compose up -d --no-build --remove-orphans api web`): all 6 long-running containers `(healthy)` (`api`, `web`, `postgres`, `redis`, `minio`, `mailpit`), `minio-init` `Exited (0)`.
   - Live HTTP checks: `GET /api/v1/health` → `200`; unauth `/reimbursements`, `/reports/reimbursements/by-category`, `/reports/reimbursements/approved-vs-paid` → all `401`; Web `/reimbursements`, `/reimbursements/payouts`, `/reports/reimbursements`, `/login` → all `200`.
   - Physical Android device / emulator walkthrough: **NOT PERFORMED** (`adb` not present on host; no device/emulator attached).

### Remaining Items / Open Decisions
- **Physical Android device walkthrough:** Camera intent, gallery picker, SAF PDF picker, and activity-recreation recovery should be spot-checked by the Project Owner on a physical Android device or emulator using `apps/mobile/build/app/outputs/flutter-apk/app-debug.apk`.
- **`OQ-11`, `OQ-12` (before Phase 6 post-lock `PAID_DAYS` carry-forward), `OQ-18` (production coordinates):** remain open per `docs/OPEN_QUESTIONS.md`.

### Handoff notes for the next agent
- Phase 5 is **COMPLETE** (pending owner physical-device spot-check and formal closure acknowledgement before Phase 6 planning).
- Do not modify completed Phase 0–5 implementations unless a genuine defect arises.
- No unapproved dependencies, no Firebase integration, no Git commits/pushes/tags, and no Production changes were made.

### Phase 4 Implementation Summary (Steps 1–6)
1. **Shared Constants & Migration `0005`:** Added 5 `WEEKOFF_*` `AUDIT_ACTIONS` to `packages/shared/src/constants/index.ts`; applied forward-only `0005_phase4_weekoff_indexes` (`weekoff_requests_status_week_start_idx`, `weekoff_assignments_user_deleted_date_idx`). Verified on `hrms_dev` (all 7 `weekoff_*` indexes confirmed via `pg_indexes`, incl. `weekoff_requests_active_user_week_uq` from `0001_init`) and clean ephemeral DB `hrms_mig_p4_test` (`0001 → 0002 → 0003 → 0004 → 0005`, dropped).
2. **Week-off Backend (`apps/api/src/weekoff/`):** `weekoff.util.ts`, `dto/weekoff.dto.ts`, `WeekoffService` (`getContext`, `create`, `list`, `listApprovalsForActor`, `cancel`, `revoke`), `WeekoffController`, `WeekoffModule` wired into `AppModule`. Registers `WeekoffApprovalHandler` on existing `@Global()` `ApprovalsService` (no parallel approval engine):
   - Synthetic attendance rows use **`AttendanceSource.APP`** (never `ADMIN_CORRECTION`); pre-existing `ADMIN_CORRECTION` rows are never overwritten automatically (logged in `skippedAdminCorrectionDates`).
   - Preserves genuine `checkInAt`/`checkOutAt`/`workedMinutes`/`source` on punched rows; enforces `HOLIDAY > WEEKOFF > LEAVE` via `resolveCalendarDayClassification`.
   - `weekoff_assignments` uses `upsert` so re-applying the same date after revoke succeeds without `P2002`.
   - Locked/published payroll safeguard writes `payroll_adjustments` marker rows on either affected date.
   - `getSummaries` omits `reason` from `/approvals/overview` and `/approvals/:id`.
3. **OpenAPI & Clients (`packages/shared`):** Exported updated `openapi/openapi.json`, regenerated TS (`schema.d.ts`, `78.4ms`) and Dart (`hrms_api_client`, `build_runner`: `18 outputs (107 actions)` in `5.7s`).
4. **Web UI (`apps/web`):** Added `/weekoff` page (*My Swaps* + *All Swaps* for HR/Admin with Revoke modal, `#6A4FB3` week-off chips, `AgeingChip`, `ApprovalTimeline`, cancel confirm dialog), `Week-off` link in `AppShell`, and `WEEKOFF` swap summary formatting in `/approvals`.
5. **Android UI (`apps/mobile`):** Added `WeekoffScreen` (with `#6A4FB3` badge, replacement-day picker, `AgeingChip`, cancel, offline cache), `RequestsHubScreen` (`Corrections | Week-off` segmented toggle inside existing *Requests* tab), and `WEEKOFF` filter chip in `ApprovalsScreen`.
6. **Verification & Evidence:**
   - `pnpm lint` (`@hrms/shared`, `@hrms/api`, `@hrms/web`): exit `0`
   - `pnpm test`: `@hrms/shared` `5/5`, `@hrms/api` `7/7` suites `33/33` tests PASS (incl. `phase4-weekoff.spec.ts` & 50k XLSX bench `1,503 ms`, `+34.58 MB` heap)
   - `pnpm --filter @hrms/web test`: `1/1` PASS
   - `pnpm test:e2e` (real Docker Postgres/Redis): **`5/5` suites (`phase0`, `phase1`, `phase2`, `phase3`, `phase4`), `27/27` tests PASS (`59.844 s`)** — covers notice/baseline/holiday/leave conflict checks, concurrent duplicate-week race `[201, 409]`, overview/history privacy (`reason` omitted), **future approved swap (`source = APP`) → nightly `processDate` (`skippedAdminCorrection = 0`) → employee punch (`source = WEB`) → nightly missed check-out & finalization (`540 min`, `WEEKOFF`)**, leave counting excluding `weekoff_date` & counting `replaces_date`, revoke restoring dates & `payroll_adjustments` marker, re-apply via `upsert`, `ADMIN_CORRECTION` preservation, and HR self-approval routed to `ADMIN` pool (`"Pending with Admin"`). Confirmed `0` leftover `P4%` users in `hrms_dev`.
   - `pnpm build` (`NODE_ENV` cleared): `@hrms/shared`, `@hrms/api`, `@hrms/web` (**24 routes** incl. `/weekoff`) exit `0`
   - `flutter analyze --no-pub --suppress-analytics`: `No issues found! (13.5s)`
   - `flutter test --no-pub --suppress-analytics`: `10/10` PASS (incl. `WeekoffScreen`)
   - `flutter build apk --debug --no-pub --suppress-analytics`: `apps/mobile/build/app/outputs/flutter-apk/app-debug.apk` (`27.0s`)
   - Docker Compose rebuild (`docker compose build api web` → `docker compose up -d --no-build --remove-orphans api web`): all 6 long-running containers `(healthy)` (`api`, `web`, `postgres`, `redis`, `minio`, `mailpit`), `minio-init` `Exited (0)`.
   - Live HTTP checks: `GET /api/v1/health` → `200`; unauth `/weekoff/context`, `/weekoff/requests`, `/weekoff/approvals` → all `401`; Web `/weekoff`, `/approvals`, `/login` → all `200`.



### Phase 3 Implementation Summary (Steps 1–10)
1. **Shared Constants & Migration `0004`:** Added 19 Phase 3 `AUDIT_ACTIONS` to `packages/shared/src/constants/index.ts`; created forward-only `0004_phase3_leave_and_approval_guards` (`approvals_entity_type_entity_id_idx`, `leave_requests_from_to_status_idx`, `attendance_corrections_status_created_idx`, `holidays_date_scope_active_uq`). Verified on `hrms_dev` (all 4 indexes confirmed via `pg_indexes`) and a clean ephemeral DB `hrms_mig_p3_test` (`0001 → 0002 → 0003 → 0004`, dropped).
2. **Push Adapter & Notifications API (`apps/api/src/notifications/`):** Added `PushGateway` interface + `NoopDevPushGateway` (no Firebase packages/credentials), `GET /api/v1/notifications`, and ownership-checked `POST /api/v1/notifications/:id/read`.
3. **Holiday Management (`apps/api/src/org/holidays.controller.ts`):** Implemented `GET /holidays`, `POST/PATCH/DELETE /holidays` (HR/Admin, `P2002` conflict handling, audit-logged).
4. **Shared Approval Engine (`apps/api/src/approvals/`):** `@Global()` `ApprovalsModule` + `ageing.util.ts` (`OQ-13` defaults 2d/5d), `ApprovalsService` (`SELECT ... FOR UPDATE`, strict no self-approval, `HR↔ADMIN` routing, never auto-approved, `USER`/`ROLE_POOL`/`UNASSIGNED`, audit-derived history, `reassign` preserving `activated_at` and updating `last_action_at`). Upgraded `ApprovalReassignmentHook` in-place (clean top-level import, `last_action_at` update, `entityType: 'APPROVAL'` audit rows, `meta.actorId` passed from `UsersService`).
5. **Leave Management (`apps/api/src/leave/`):** `leave-calc.util.ts`, `LeaveService` (leave types CRUD, balances & row-locked adjustments, cross-year `leave_request_allocations`, ascending-year `SELECT ... FOR UPDATE` preventing deadlocks & double-spend, overlap checks, cancel/revoke, privacy-safe `GET /leave/calendar` with CSV/XLSX export), `LeaveAccrualService` (BullMQ monthly/annual accrual & rollover, disabled in `NODE_ENV=test`), and `LeaveApprovalHandler`.
6. **Attendance Corrections (`apps/api/src/attendance/`):** `CorrectionsService` + `CorrectionsController` (`POST/GET /attendance/corrections`), `AttendanceCorrectionApprovalHandler` recomputing `workedMinutes`/`status` (`source = ADMIN_CORRECTION`, clearing `missedCheckOut`, locked-payroll `payroll_adjustments` safeguard).
7. **Phase 3 Reports (`apps/api/src/reports/phase3-reports.controller.ts`):** `GET /reports/attendance/corrections-summary` (full `ATTENDANCE_CORRECTED` month attribution) and `GET /reports/leave/utilisation?year=YYYY`, both supporting JSON/CSV/XLSX via `ReportExporterService`.
8. **OpenAPI & Clients (`packages/shared`):** Exported `openapi/openapi.json`, regenerated TS (`schema.d.ts`, `75ms`) and Dart (`hrms_api_client`, `build_runner`: `43 outputs (165 actions)` in `5.2s`).
9. **Web & Android UI (`apps/web`, `apps/mobile`):** Added `AgeingChip` and `ApprovalTimeline` on both platforms; Web routes `/approvals`, `/leave`, `/leave/manage`, `/holidays`, `/attendance/corrections`, `/reports/leave` + `AppShell` nav links; Android `LeaveScreen` (with offline cache), `CorrectionsScreen`, and `ApprovalsScreen` wired into `MainShell`.
10. **Verification & Evidence:**
    - `pnpm lint` (`@hrms/shared`, `@hrms/api`, `@hrms/web`): exit `0`
    - `pnpm test`: `@hrms/shared` `5/5`, `@hrms/api` `6/6` suites `30/30` tests PASS (incl. `phase3-approvals-leave.spec.ts` & 50k XLSX bench `1,332 ms`, `+33.88 MB` heap)
    - `pnpm --filter @hrms/web test`: `1/1` PASS
    - `pnpm test:e2e` (real Docker Postgres/Redis): regression suites `phase0`, `phase1`, `phase2` `3/3` suites `17/17` PASS; `phase3.e2e-spec.ts` `6/6` PASS (`16.226 s`, incl. concurrent leave double-spend `[201, 422]`, `30 Dec–2 Jan` split excluding `1 Jan` holiday, privacy leak assertions, `activated_at`/`last_action_at` reassignment invariants, double-decision `[200, 409]`, HR→Admin routing, manager re-point + `APPROVER_DEACTIVATED` unassigned queue, correction approval updating attendance, report reconciliations, CSV formula neutralisation `'=Emp One`, notification IDOR `404`). Zero leftover `P3%` rows in `hrms_dev`.
    - `pnpm build`: `@hrms/shared`, `@hrms/api`, `@hrms/web` (**23 routes**) exit `0`
    - `flutter analyze --no-pub --suppress-analytics`: `No issues found! (15.3s)`
    - `flutter test --no-pub --suppress-analytics`: `9/9` PASS (incl. `AgeingChip`, `LeaveScreen`, `CorrectionsScreen`, `ApprovalsScreen`)
    - `flutter build apk --debug --no-pub --suppress-analytics`: `apps/mobile/build/app/outputs/flutter-apk/app-debug.apk` (`30.1s`)
    - Docker Compose rebuild (`docker compose build api web` → `docker compose up -d --no-build --remove-orphans api web`): all 6 long-running containers `(healthy)` (`api`, `web`, `postgres`, `redis`, `minio`, `mailpit`), `minio-init` `Exited (0)`.
    - Live HTTP checks: `GET /api/v1/health` → `200`; unauth `/approvals/pending`, `/approvals/overview`, `/leave/balance`, `/holidays`, `/reports/leave/utilisation?year=2026` → all `401`; Web `/approvals`, `/leave`, `/leave/manage`, `/holidays`, `/attendance/corrections`, `/reports/leave`, `/login` → all `200`.


