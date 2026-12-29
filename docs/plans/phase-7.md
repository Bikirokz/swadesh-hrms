# Phase 7 Implementation Plan — Reports, HR Dashboard, Security Hardening & Production Release

**Status:** PROPOSED — Planning Only (Awaiting Project Owner review & formal implementation authorization)  
**Target Phase:** Phase 7 — Reports, HR Dashboard, Security Hardening and Production Release (Weeks 15–17)  
**Date Prepared:** 2026-12-29  
**Git Branch:** `phase-7-planning` (branched cleanly from `origin/main` @ `772edefd658055f84964ce1719dc879a47b6de6d`)  
**Governing Specification:** `HRMS_MVP_Master_Roadmap_v2.0.md` (Sections 0, 2, 2.1, 3, 4, 6.4, 7.6, 8.1, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19)  
**Accepted ADRs Respected:** `ADR-0001` through `ADR-0007`  
**Phase 0–6 Baseline:** COMPLETE & promoted to `main` (`772edefd658055f84964ce1719dc879a47b6de6d`; migrations `0001`–`0007` applied; `7/7` E2E suites `35/35` PASS; API unit `48/48` PASS; Flutter `17/17` PASS; Docker stack healthy incl. Alpine Chromium PDF rendering).

> **Authorization boundary:** Planning only. No application code, schema, migrations, dependencies, API contracts, UI, production resources, Git commits, or pushes are authorized under this task.

---

## 1. Objective & Strict Scope Boundary

Phase 7 closes the MVP by delivering the remaining **four v1.1 detail reports**, the **12-tile HR Dashboard** (API + Web UI), a **complete OWASP & Section 2.1 security/RBAC hardening pass**, a **500-concurrent-user load test (`p95 < 500 ms`)**, **encrypted daily PostgreSQL backups + verified restore drill**, **signed Android release AAB with R8/obfuscation**, and **release/user-guide documentation**.

### Strictly In Scope (Roadmap Section 12 — Phase 7)
1. Four v1.1 read-only detail reports (with JSON/CSV/XLSX export via `ReportExporterService`, row cap, formula-injection neutralization, and `REPORT_EXPORTED` audit):
   - `GET /reports/attendance`
   - `GET /reports/leave`
   - `GET /reports/reimbursements`
   - `GET /reports/non-working-day-punches`
2. HR Dashboard API (`GET /reports/hr-dashboard`) and Web Console (`/dashboard`) with **all 12 approved tiles**, filters (`from`, `to`, `department_id`), snapshot vs ranged semantics, live provisional "Today" bucket precedence, and optional Redis cache (≤ 60 s TTL).
3. Security hardening & OWASP checklist verification across file upload, employee documents, CSV import, CSV/XLSX exports, RBAC/IDOR (negative test for **every** Section 2.1 row), application logging, signed URLs, and HTTP headers.
4. Reproducible **500-concurrent-user load test** verifying `p95 < 500 ms` on read APIs, dashboard, and report endpoints.
5. Encrypted daily PostgreSQL backup script, retention policy wiring, and verified restore drill on an isolated ephemeral database.
6. Android release signing configuration, R8/ProGuard obfuscation, signed release **AAB** generation, and Google Play **internal testing track** preparation checklist.
7. Production deployment preparation checklist, release runbook, and user guide.

### Explicitly Out of Scope (Sections 7.6, 16, 17 — Not Built or Stubbed)
- Custom report builder, saved filters, scheduled/emailed reports, advanced BI, predictive analytics, or AI chatbot.
- Re-implementing reports already completed in Phases 2–6 (`monthly-summary`, `department-wise`, `corrections-summary`, `leave/utilisation`, `reimbursements/by-category`, `reimbursements/approved-vs-paid`, `payroll/summary`).
- Bulk bank payout CSV for reimbursements, automated statutory tax slabs, multi-company tenancy, iOS app, OCR/expiry document features, biometric attendance, advanced shift rostering.
- **Actual production deployment** or **actual Google Play upload** (remains unauthorized until Project Owner sign-off and resolution of `OQ-11`, `OQ-18`, and device walkthroughs).

---

## 2. Roadmap References & Approved Acceptance Criteria

From `HRMS_MVP_Master_Roadmap_v2.0.md` Section 12 (v1.1 + v2.0 Phase 7):
- **v1.1:** Reports and exports, performance and security pass, backups, Play Store release build (internal testing track), production deploy *(prep only until authorized)*, user guide. *Accept:* E2E suite green; load test with 500 concurrent users meets `p95 < 500 ms` on read APIs; OWASP checklist done; signed AAB generated.
- **v2.0 Added:**
  1. Tiles 1–3 satisfy `total = active + inactive`.
  2. Tiles 4–6 plus `"not working today"` equal employed `ACTIVE` users for the date, on a seed day containing a holiday, a week-off, a full-day leave, and a half-day leave.
  3. Tile 10 equals the row count of `GET /approvals/overview` and its ageing split sums to the total.
  4. Tile 11 equals the payroll run totals and tile 12 equals the reimbursement summary to the paise.
  5. Tile 7 equals the monthly-summary figure for the same range.
  6. Employee and Manager get HTTP `403` on the dashboard.
  7. Dashboard and report endpoints meet `p95 < 500 ms` on the 500-user load test.
  8. OWASP checklist items for file upload, IDOR on documents, and CSV injection pass.
  9. Every Section 2.1 row has a passing negative test.

---

## 3. Current Implementation Inventory (Repository State @ `772edef`)

### Already Complete (Phases 0–6 — Do Not Duplicate)
- Modular-monolith NestJS API (`apps/api/src/`) with `auth`, `users` (incl. `documents` & CSV import), `org` (locations, departments, holidays), `attendance`, `leave`, `weekoff`, `approvals` (shared engine + ageing + overview), `reimbursement`, `payroll`, `payslip` (Puppeteer + Alpine Chromium), `files` (SSE-S3 private bucket, magic bytes, virus hook, guarded `/files/:id/url` blocking `EMPLOYEE_DOCUMENT`, `PAYSLIP`, `PAYOUT_EXPORT`), `notifications`, `audit` (append-only, secret redaction), `settings`, `messaging`.
- Reports delivered in Phases 2–6:
  - Phase 2: `GET /reports/attendance/monthly-summary`, `GET /reports/attendance/department-wise`
  - Phase 3: `GET /reports/attendance/corrections-summary`, `GET /leave/calendar`, `GET /reports/leave/utilisation`
  - Phase 5: `GET /reports/reimbursements/by-category`, `GET /reports/reimbursements/approved-vs-paid`
  - Phase 6: `GET /reports/payroll/summary`
- Security middleware in `apps/api/src/main.ts`: `helmet()`, restricted `cors` (`WEB_ORIGIN`, `credentials: true`), `cookieParser()`, `correlationIdMiddleware`, global `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })`, `HttpExceptionFilter`.
- Production init guard in `apps/api/prisma/prod-init.ts`: requires `NODE_ENV=production`, `--confirm-production-init`, non-`DEV_ONLY` name, and non-zero `LAT`/`LNG`.
- CI workflow in `.github/workflows/ci.yml` (runs lint, unit, migrations, double-seed, E2E, build, Flutter debug APK).

### Genuine Gaps Identified (Missing / Incomplete for Phase 7)
1. **Four v1.1 detail report endpoints missing:** `/reports/attendance`, `/reports/leave`, `/reports/reimbursements`, `/reports/non-working-day-punches`.
2. **HR Dashboard missing:** No `GET /reports/hr-dashboard` endpoint and no `/dashboard` Web page (`apps/web/src/app/page.tsx` still displays `"Phase 0 Foundation Shell"`).
3. **Export row-cap setting consistency:** Verify `Phase5ReportsController` and `Phase6ReportsController` pass `await reportsService.getExportMaxRows()` (from `settings.report_export_max_rows`) rather than relying solely on the `50_000` default parameter in `ReportExporterService`.
4. **Section 2.1 negative RBAC test matrix & OWASP report incomplete:** Individual phase E2E tests cover most routes, but there is no single matrix suite verifying **every** row of Roadmap Section 2.1 + consolidated `docs/security/owasp-checklist.md`.
5. **500-concurrent-user load test missing:** No reproducible load-test script, seed script, or `p95` evidence artifact exists.
6. **Encrypted DB backup & restore verification missing:** No `scripts/backup-pg.sh` / `scripts/verify-restore-pg.sh` or restore drill evidence exists.
7. **Android release signing & R8 missing (`apps/mobile/android/app/build.gradle`):** Currently `buildTypes.release` uses `signingConfigs.debug` with no `minifyEnabled true`, `shrinkResources true`, `proguard-rules.pro`, or `key.properties` signing wiring; no signed release `.aab` generated.
8. **CI label drift (`.github/workflows/ci.yml` line 124):** Step still says `"Run Phase 0 API integration tests"` (cosmetic fix only — runs full `pnpm test:e2e`).
9. **User guide & release documentation missing:** No `docs/USER_GUIDE.md` or `docs/RELEASE_RUNBOOK.md`.

---

## 4. Reuse Inventory (Zero Duplication)

| Existing Asset | Path | Reuse in Phase 7 |
| --- | --- | --- |
| `ReportsService` | `apps/api/src/reports/reports.service.ts` | `getExportMaxRows()`, `logExport()`, `getMonthlyAttendanceSummary()`, `getDepartmentWiseAttendance()` |
| `ReportExporterService` | `apps/api/src/reports/report-exporter.service.ts` | Streaming CSV (UTF-8 BOM) & ExcelJS `WorkbookWriter` XLSX, formula neutralization, 50k cap |
| `ApprovalsService` | `apps/api/src/approvals/approvals.service.ts` | `listOverview()` & `getAgeingThresholds()` — Tile 10 **must** reuse the same query/ageing logic |
| `Phase5ReportsController` / `Phase6ReportsController` | `apps/api/src/reports/` | Extract/reuse exact reimbursement & payroll summary aggregation helpers so Tiles 11 & 12 reconcile to the paise |
| `RedisService` | `apps/api/src/common/redis/redis.service.ts` | Optional ≤ 60 s dashboard cache (`hr-dashboard:<tz>:<from>:<to>:<dept>`) |
| `geofence.util.ts` | `apps/api/src/attendance/geofence.util.ts` | `isWithinEmploymentPeriod`, `computeAttendancePercentage`, `resolveCalendarDayClassification`, `getMonthDateRange` |
| `reimbursement.util.ts` | `apps/api/src/reimbursement/reimbursement.util.ts` | `toSafePaise`, `paiseToExactDecimal`, `classifyPaymentRoute` |
| Web UI primitives | `apps/web/src/components/ui/index.tsx` | `StatusChip`, `AgeingChip`, `LoadingSkeleton`, `EmptyState`, `ErrorRetry`, `PrimaryButton` |
| Format helpers | `apps/web/src/lib/format.ts` | `formatInrPaise`, `formatIndianDate`, `formatIndianDateTime` |
| Existing E2E suites | `apps/api/test/integration/phase0..phase6.e2e-spec.ts` | Full regression base |

---

## 5. Exact Proposed Files & Modules to Change

### New Files
- `apps/api/src/reports/phase7-reports.controller.ts` — 4 v1.1 detail reports + `GET /reports/hr-dashboard`
- `apps/api/src/reports/hr-dashboard.service.ts` — 12-tile aggregation, mutually exclusive "Today" buckets, optional 60 s Redis cache
- `apps/api/test/unit/phase7-dashboard-reports.spec.ts` — unit tests for today's bucket precedence, trend ranges, tile math
- `apps/api/test/integration/phase7.e2e-spec.ts` — detail reports, dashboard reconciliation (Tiles 1–12), export audit & formula neutralization
- `apps/api/test/integration/phase7-security-matrix.e2e-spec.ts` — negative RBAC/IDOR test for every Section 2.1 row + OWASP upload/doc/CSV checks
- `apps/api/scripts/load-test-phase7.mjs` — reproducible 500-concurrent-user load test using **Node 22 built-in `fetch` / concurrency pool (zero new npm dependencies)**
- `apps/web/src/app/dashboard/page.tsx` — 12-tile HR Dashboard (number tiles + SVG/CSS distribution bar chart + monthly trend line chart; **zero unapproved chart dependencies**)
- `apps/web/src/app/reports/details/page.tsx` — tabbed viewer/exporter for the 4 v1.1 detail reports (Attendance, Leave, Reimbursements, Non-Working-Day Punches)
- `apps/mobile/android/app/proguard-rules.pro` — R8/ProGuard keep rules for Flutter, `flutter_secure_storage`, `geolocator`, `image_picker`, `file_picker`
- `scripts/backup-pg.sh` & `scripts/verify-restore-pg.sh` — encrypted daily `pg_dump` + restore drill verification
- `docs/security/owasp-checklist.md` — completed OWASP verification record with evidence
- `docs/RELEASE_RUNBOOK.md` — deployment, backup/restore, Play Store internal testing checklist
- `docs/USER_GUIDE.md` — role-by-role guide (Employee, Manager, HR, Admin)
- `docs/performance/phase7-load-test-report.md` — recorded 500-user load test metrics & environment specs

### Modified Files (Minimal, Surgical)
- `apps/api/src/reports/reports.module.ts` — register `Phase7ReportsController` & `HrDashboardService`
- `apps/api/src/reports/phase5-reports.controller.ts` & `phase6-reports.controller.ts` — ensure `maxRows = await this.reportsService.getExportMaxRows()` is passed explicitly (and extract reusable summary helpers for Tiles 11–12 without changing API contracts)
- `apps/web/src/components/layout/AppShell.tsx` — add `HR Dashboard` (`/dashboard`, HR/Admin) and `Detail Reports` (`/reports/details`, HR/Admin + Manager tab visibility)
- `apps/web/src/app/page.tsx` — keep health indicator or route authenticated HR/Admin to `/dashboard`
- `apps/mobile/android/app/build.gradle` — release signing config from `key.properties` / env vars (never committed), `minifyEnabled true`, `shrinkResources true`, `proguardFiles`
- `.github/workflows/ci.yml` — update line 124 step label to reflect Phase 0–7 E2E suite
- `packages/shared/openapi/openapi.json` & `packages/shared/src/generated/{ts,dart}/` — regenerated after API additions
- `docs/PROGRESS.md` — Phase 7 execution evidence once implemented

---

## 6. Database Migration Assessment

**NO database schema migration is required for Phase 7.**  
All source-of-truth tables (`users`, `departments`, `attendance`, `holidays`, `weekoff_assignments`, `leave_requests`, `leave_types`, `approvals`, `approval_steps`, `reimbursement_claims`, `payroll_runs`, `payroll_items`, `employee_documents`, `files`, `audit_logs`, `settings`) and indexes already exist from migrations `0001`–`0007`.

- **Conditional contingency:** Only if the 500-concurrent-user load test exposes a slow sequential scan on an unindexed predicate (verified via `EXPLAIN ANALYZE`), prepare a minimal additive index-only migration `0008_phase7_perf_indexes` and verify it on both a clean ephemeral DB and `hrms_dev`.

---

## 7. API & OpenAPI Changes

### 7.1 Four v1.1 Detail Reports (All support `?format=json|csv|xlsx`, capped by `report_export_max_rows`, audited `REPORT_EXPORTED`)
| Endpoint | Roles | Filters | Key Fields & Privacy Rules |
| --- | --- | --- | --- |
| `GET /reports/attendance` | HR, Admin; Manager (**team only**) | `from`, `to` (≤ `report_max_range_days`, default 366), `department_id`, `user_id`, `attendance_status` | Date, employee code/name, department, status, check-in/out UTC, worked minutes, `missedCheckOut`, `workedOnNonWorkingDay`, source |
| `GET /reports/leave` | HR, Admin; Manager (**team only**) | `from`, `to`, `department_id`, `user_id`, `status`, `leave_type_id` | Request metadata, dates, days, paid/unpaid, status, submitted date — **never** exposes leave reasons or attachment URLs/keys |
| `GET /reports/reimbursements` | HR, Admin (`403` for Employee/Manager) | `from`, `to`, `department_id`, `user_id`, `status` | `claimNo`, dates, employee, dept, status, `paymentRoute` (`unpaid`/`manual`/`payroll`), integer paise (`totalOriginalPaise`, `totalApprovedPaise`, `paidAmountPaise`) — **never** exposes bill URLs/keys |
| `GET /reports/non-working-day-punches` | HR, Admin; Manager (**team only**) | `from`, `to`, `department_id`, `user_id` | Attendance rows where `worked_on_non_working_day = true` (`HOLIDAY`/`WEEKOFF`/`LEAVE` kept as classification, actual `workedMinutes`, punch times) |

### 7.2 HR Dashboard Endpoint
- **`GET /reports/hr-dashboard?from=YYYY-MM-DD&to=YYYY-MM-DD&department_id=<uuid>`**
  - **Roles:** `HR`, `ADMIN` only (**`403`** for `EMPLOYEE` and `MANAGER`).
  - **Defaults:** `from` = 1st day of current company-local month; `to` = today (company-local). Max span `report_max_range_days` (`366`).
  - **Cache:** Optional Redis key with TTL **`60` seconds** max (bypassed safely if Redis unavailable; correctness never depends on cache).
  - **View-only:** Not exported (underlying reports handle CSV/XLSX exports).
  - **Exact 12-tile contract (Section 7.6):**
    1. `totalEmployees` — non-deleted users (`ACTIVE + INACTIVE`), **snapshot** (ignores date range, respects optional `department_id`).
    2. `activeEmployees` — non-deleted users with `status = ACTIVE`, **snapshot**.
    3. `inactiveEmployees` — non-deleted users with `status = INACTIVE`, **snapshot**.
    4. `todayPresent` — employed `ACTIVE` users with a check-in today (precedence below). **Provisional live figure.**
    5. `todayAbsent` — expected workforce today with no check-in yet, labelled `"not checked in"`. **Provisional live figure.**
    6. `employeesOnLeaveToday` — employed `ACTIVE` users on approved leave covering today (full-day, or half-day and not yet checked in). **Provisional live figure.**
    - *(Plus `notWorkingToday` bucket: holiday or week-off today — mutually exclusive sum: `todayPresent + todayAbsent + employeesOnLeaveToday + notWorkingToday === employedActiveUsersToday`!)*
    - **Strict "Today" bucket precedence:** (1) holiday or week-off today → `notWorkingToday`; (2) full-day approved leave → `employeesOnLeaveToday`; (3) checked in today → `todayPresent`; (4) half-day approved leave and not yet checked in → `employeesOnLeaveToday`; (5) otherwise → `todayAbsent`.
    7. `attendancePct` — finalised days only over `[from, to]` matching `GET /reports/attendance/monthly-summary` formula (`OQ-14`).
    8. `departmentDistribution[]` — active employees per department (and `"Unassigned"`), **snapshot**.
    9. `monthlyAttendanceTrend[]` — `attendance_pct` per calendar month overlapping range (default last 6 months when default range used, or months overlapping `[from, to]`).
    10. `pendingApprovals` — `{ total, byEntityType, byAgeingBand: { NORMAL, AGEING, OVERDUE } }`, matching `GET /approvals/overview` exactly (requester's `department_id` filter applied).
    11. `monthlyPayrollSummary` — stored payroll summary for the month containing `to` (reconciles to `payroll_items` to the paise; provisional if `DRAFT`; **Admin receives aggregates only, zero per-employee rows** per `OQ-05`).
    12. `monthlyReimbursementSummary` — approved-vs-paid summary for the month containing `to` (reconciles to the paise; zero double-counting).

### 7.3 OpenAPI & Generated Clients
Annotate all 5 new endpoints in Swagger/OpenAPI, run `pnpm openapi:export`, `pnpm codegen:clients`, and `dart run build_runner build --delete-conflicting-outputs`.

---

## 8. Web Dashboard & Reports Implementation Plan

Strict adherence to **Section 11 design tokens** (`#1F4EA3` Primary, `#163A7A` Primary dark, `#16A394` Teal, `#2E7D32` Success, `#ED8B00` Warning, `#C62828` Danger, `#F6F8FB` Background, `#FFFFFF` Surface, `#E1E6EE` Border; Inter font; `₹ 1,23,456.00`, `DD MMM YYYY`, 12-hour AM/PM).

- **`/dashboard` (HR & Admin only):**
  - Filter bar: `From`, `To`, `Department`, *Refresh* button, explicit `"Live / provisional today figures"` badge and `"Last computed"` timestamp.
  - All 12 tiles laid out cleanly: KPI cards (Tiles 1–7, showing `"not checked in"` on Tile 5 and `"not working today"` companion chip), clean responsive SVG/CSS **bar chart** for Tile 8 (department distribution), clean SVG/CSS **line chart** for Tile 9 (monthly attendance trend), Tile 10 pending approvals breakdown by entity & `AgeingChip` band (linking to `/approvals`), Tile 11 payroll summary card (provisional tag if `DRAFT`, linking to `/reports/payroll`), Tile 12 reimbursement summary card (linking to `/reports/reimbursements`).
  - Zero new charting packages (pure accessible SVG + Tailwind — avoids ADR overhead and keeps bundle lean).
- **`/reports/details` (HR, Admin, Manager):**
  - Tabs: *Attendance Detail*, *Leave Detail*, *Reimbursements Detail* (HR/Admin only), *Non-Working-Day Punches*.
  - Date range, department, employee, status filters + CSV/XLSX download buttons using `apiFetchBlob`.
- All pages include loading skeletons, empty states, error-retry banners, and accessible labels.

---

## 9. Security Test Matrix & OWASP Top 10:2021 Checklist

Dedicated suite: `apps/api/test/integration/phase7-security-matrix.e2e-spec.ts` + record in `docs/security/owasp-checklist.md`.

### 9.1 Section 2.1 Permission Matrix — Row-by-Row Negative-Test Requirements (All 18 Rows)

Every individual row of `HRMS_MVP_Master_Roadmap_v2.0.md` Section 2.1 has its own traceable test scenario in `phase7-security-matrix.e2e-spec.ts`. No distinct rows are merged.

| # | Capability & Roadmap Ref | Allowed Role(s) & Scope | Unauthorized Role(s) | Expected Status / Field Redaction | Specific E2E Test Scenario | Expected Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | View own profile (`GET /me`) — §2.1 row 1, §6.1 | `EMPLOYEE`, `MANAGER`, `HR`, `ADMIN` (own record) | Unauthenticated / deactivated user | `401 Unauthorized`; bank masked last 4 | Call `GET /me` with no token, expired token, and deactivated user token; confirm own valid token returns masked bank only (no `passwordHash` or `bankAccountNoEnc`). | Passing `401` + field-exclusion test output |
| 2 | Edit own emergency contact (`PATCH /me/profile`) — §2.1 row 2, §6.1 | `EMPLOYEE`, `MANAGER`, `HR`, `ADMIN` (emergency contact fields only) | Any role sending non-emergency fields; unauthenticated | `400`/`403` (field rejected via `forbidNonWhitelisted` / guard); `401` unauth | Submit `PATCH /me/profile` attempting to change `email`, `phone`, `role`, `status`, or `date_of_joining`; verify rejection and unchanged DB row; valid emergency-contact edit succeeds. | Passing rejection + DB-unchanged assertion |
| 3 | View basic profile of a direct report — §2.1 row 3, §6.1 | `MANAGER` (`T`: direct reports only, basic fields); `HR`, `ADMIN` (all) | `EMPLOYEE` (any other user); `MANAGER` (non-report) | `403`/`404` for non-report/Employee; omit emergency contact, exit reason, bank, documents for `MANAGER` | `MANAGER` fetches direct report (assert restricted basic-field set only) and non-report (assert `403`/`404`); `EMPLOYEE` fetches another user (assert `403`). | Passing direct-report redaction + negative test output |
| 4 | View any employee's full profile (bank account masked to last 4) — §2.1 row 4, §6.1 | `HR`, `ADMIN` (all; bank masked to last 4) | `EMPLOYEE`, `MANAGER` | `403` for Employee/Manager; HR/Admin never receive raw full bank number | `EMPLOYEE` & `MANAGER` call `GET /users` and `GET /users/:id` for arbitrary user → `403`; `HR` & `ADMIN` receive masked `****1234` and no `bankAccountNoEnc`. | Passing `403` + masked-field assertion |
| 5 | Create/edit profile, joining/exit info, manager, department — §2.1 row 5, §6.1–6.2 | `ADMIN` only | `EMPLOYEE`, `MANAGER`, `HR` | `403 Forbidden` (HR read-only per `OQ-04`) | `EMPLOYEE`, `MANAGER`, and `HR` call `POST /users` and `PATCH /users/:id` (profile, joining/exit, manager, department) → all `403`; `PATCH /users/:id` rejects `status` field for Admin too. | Passing `403` assertions across all 3 roles |
| 6 | Activate / deactivate user — §2.1 row 6, §6.2 | `ADMIN` only | `EMPLOYEE`, `MANAGER`, `HR`; `ADMIN` targeting self or last active Admin | `403` for Employee/Manager/HR; `400`/`409` for self or last active Admin | `EMPLOYEE`, `MANAGER`, `HR` call `POST /users/:id/deactivate` & `/activate` → `403`; `ADMIN` self-deactivate and last-Admin deactivate blocked; valid deactivate revokes refresh tokens. | Passing `403` + self/last-Admin + token revocation output |
| 7 | CSV bulk import — §2.1 row 7, §6.3 | `ADMIN` only | `EMPLOYEE`, `MANAGER`, `HR` | `403 Forbidden` | `EMPLOYEE`, `MANAGER`, and `HR` call `GET /users/import/template` and `POST /users/import` (dry-run & commit) → `403`; Admin dry-run/commit leaks zero temporary passwords in logs or `audit_logs`. | Passing `403` + log/audit scan evidence |
| 8 | Employee documents: list, view, download — §2.1 row 8, §6.4 | `HR`, `ADMIN` only (via guarded `/users/:id/documents/...`) | `EMPLOYEE`, `MANAGER`; any role via `/files/:id/url` | `403` for Employee/Manager and `/files/:id/url`; `404` for mismatched `:id`/`:docId` | `EMPLOYEE` & `MANAGER` call `GET /users/:id/documents` and `/download` → `403`; cross-user `docId` under wrong `:id` → `404`; `GET /files/:id/url` for `EMPLOYEE_DOCUMENT` → `403`; verify `DOCUMENT_LISTED`/`ACCESSED`/`ACCESS_DENIED` audit rows without signed URLs. | Passing `403`/`404` + audit row assertions |
| 9 | Employee documents: upload, edit metadata, delete — §2.1 row 9, §6.4 | `HR`, `ADMIN` only | `EMPLOYEE`, `MANAGER` | `403` for Employee/Manager; `413` > 5 MB; `400` bad magic bytes | `EMPLOYEE` & `MANAGER` call `POST /users/:id/documents`, `PATCH .../:docId`, `DELETE .../:docId` → `403`; HR/Admin uploading `5.1 MB` → `413` (not stored); disguised `.exe` renamed `.pdf` → `400` (not stored). | Passing `403`/`413`/`400` + audit assertions |
| 10 | HR dashboard (`GET /reports/hr-dashboard`) — §2.1 row 10, §7.6 | `HR`, `ADMIN` (`ADMIN` sees Tile 11 as aggregates only) | `EMPLOYEE`, `MANAGER` | `403 Forbidden` | `EMPLOYEE` & `MANAGER` call `GET /reports/hr-dashboard` → `403`; `ADMIN` receives `200` with all 12 tiles and zero per-employee payroll rows inside Tile 11. | Passing `403` + Tile 11 redaction check |
| 11 | Attendance reports (monthly, department-wise, regularisation, detail, non-working-day) — §2.1 row 11, §7.6 | `HR`, `ADMIN` (all permitted attendance data); `MANAGER` (`T`: strictly direct reports only, **including department-wise**) | `EMPLOYEE` (all); `MANAGER` (non-report employee data) | `403` for Employee; direct-reports-only scoping for Manager across JSON and CSV/XLSX (no unauthorized cross-team employee data) | (1) `EMPLOYEE` requests monthly, department-wise, regularisation, detail, and non-working-day attendance reports → `403`; (2) `MANAGER` requests department-wise attendance → permitted response with direct-report data only; (3) `MANAGER` filters department-wise to a department containing non-report employees → zero unauthorized employee data returned; (4) `MANAGER` supplies non-report `user_id` → scoped to direct reports / no cross-team leakage; (5) `HR`/`ADMIN` access all permitted department-wise data; (6) JSON and CSV/XLSX exports enforce identical Manager reporting-line restrictions. *(Note for implementation: verify existing Phase 2 `GET /reports/attendance/department-wise` controller/service matches `T` scoping for Managers.)* | Manager permitted department-wise test pass, non-report exclusion assertion, Employee `403` assertion, export scoping assertions, HR/Admin access assertions |
| 12 | Leave calendar, utilisation & leave detail — §2.1 row 12, §7.6 | `HR`, `ADMIN` (all); `MANAGER` (`T`: direct reports only) | `EMPLOYEE` (all); `MANAGER` (non-report `user_id`) | `403` for Employee; direct-reports-only for Manager; **omit** leave reasons and attachment URLs/keys for all roles | `EMPLOYEE` calls `/leave/calendar`, `/reports/leave/utilisation`, `/reports/leave` → `403`; `MANAGER` passing non-report `user_id` → scoped/empty; verify JSON & exports contain zero `reason`/`attachmentFileId`/signed URLs. | Passing `403` + scoping + privacy-omission assertions |
| 13 | Reimbursement reports (`by-category`, `approved-vs-paid`, detail) — §2.1 row 13, §7.6 | `HR`, `ADMIN` only | `EMPLOYEE`, `MANAGER` | `403 Forbidden`; omit bill URLs/keys | `EMPLOYEE` & `MANAGER` call all 3 reimbursement report endpoints → `403`; HR/Admin detail response contains zero bill storage keys or signed URLs. | Passing `403` + privacy assertions |
| 14 | Payroll summary reports & dashboard payroll tile — §2.1 row 14, §7.6, `OQ-05` | `HR` (full + dept); `ADMIN` (`A`: **aggregates only**) | `EMPLOYEE`, `MANAGER` | `403` for Employee/Manager; `ADMIN` response has `scope: 'AGGREGATES_ONLY'` and **no** `items` / per-employee payroll data | `EMPLOYEE` & `MANAGER` call `GET /reports/payroll/summary` → `403`; `ADMIN` calls summary & dashboard Tile 11 → `200` with department aggregates only (`items === undefined`, zero employee codes/net-pay rows); `HR` gets full summary. | Passing `403` + Admin aggregate-only assertion |
| 15 | Per-employee payroll data & payslips — §2.1 row 15, §7.5 | **Own payslip:** any authenticated user (own only); **All per-employee payroll & payout exports:** `HR` only | `EMPLOYEE` (another's payslip, salary structures, payroll runs/exports); `MANAGER` (all non-own); **`ADMIN` (all non-own per-employee payroll & payout exports)** | `403 Forbidden`; generic `/files/:id/url` returns `403` for `PAYSLIP` & `PAYOUT_EXPORT` | Separate assertions: (a) Employee A downloads own payslip → `200` (≤ 300 s); (b) Employee A downloads Employee B's payslip → `403`; (c) `ADMIN` & `MANAGER` download Employee A's payslip → `403`; (d) `ADMIN`, `MANAGER`, `EMPLOYEE` call `/salary-structures`, `/payroll/runs`, `/payroll/runs/:id/payout-exports/:exportId/download` → `403`; (e) `/files/:id/url` for `PAYSLIP` & `PAYOUT_EXPORT` → `403`. | Passing separate own vs other vs Admin vs generic-file assertions |
| 16 | Approvals overview (read-only for steps not assigned to viewer) — §2.1 row 16, §8.1 | `HR`, `ADMIN` (read-only overview of all `PENDING` approvals) | `EMPLOYEE`, `MANAGER`; **`HR`/`ADMIN` deciding steps not assigned to them** | `403` for Employee/Manager on `/approvals/overview`; `403` when HR/Admin tries to approve/reject a step assigned to another user/role; no leave reasons or bill images | `EMPLOYEE` & `MANAGER` call `GET /approvals/overview` → `403`; `HR` & `ADMIN` receive overview with zero `reason`/bill fields; `HR` attempting `POST /approvals/:id/approve` on a `MANAGER`-assigned or `ADMIN`-assigned step (and `ADMIN` on `HR`/`MANAGER` step) → `403`; self-approval → `403`. | Passing `403` overview + `403` unauthorized-decision + privacy assertions |
| 17 | Unassigned approvals queue & reassign — §2.1 row 17, §8.1 | `ADMIN` only | `EMPLOYEE`, `MANAGER`, `HR` | `403 Forbidden` | `EMPLOYEE`, `MANAGER`, and `HR` call `GET /approvals/unassigned` and `POST /approvals/:id/reassign` → `403`. | Passing `403` assertions across all 3 roles |
| 18 | Export a report (CSV/XLSX) — §2.1 row 18, §7.6 | `HR`, `ADMIN` (all permitted reports); `MANAGER` (`T`: permitted team reports only) | `EMPLOYEE` (all exports); `MANAGER` (HR-only exports: reimbursement reports, payroll summary) | `403` for unauthorized role; `422 EXPORT_TOO_LARGE` when > `report_export_max_rows`; formula cells neutralised; `REPORT_EXPORTED` audited | (a) `EMPLOYEE` requests `?format=csv` & `xlsx` on every report → `403`; (b) `MANAGER` succeeds on permitted direct-report-scoped exports (`monthly-summary`, `department-wise`, `corrections-summary`, `/reports/attendance`, `/reports/leave`, `/reports/non-working-day-punches` — direct reports only) and receives `403` on HR-only report exports (reimbursements, payroll summary); (c) row count exceeding `settings.report_export_max_rows` → `422 EXPORT_TOO_LARGE`; (d) leading `=`, `+`, `-`, `@`, `\t`, `\r` neutralised; (e) `REPORT_EXPORTED` audit written. | Passing permitted vs denied export + row-cap + formula-neutralization + audit assertions |

### 9.2 OWASP Top 10:2021 Checklist (Baseline & Evidence Requirements)

**Baseline edition:** **OWASP Top 10:2021**.  
*Status starts as **`PENDING`** for every category during planning. No category may be marked `PASS` until actual Phase 7 implementation tests and evidence exist.*

| Category | Scope & Phase 7 Verification Check | Planned Evidence | Status (Planning) |
| --- | --- | --- | --- |
| **A01:2021 — Broken Access Control** | All 18 rows of Section 2.1 matrix; IDOR on `/payslips/:id/download`, `/users/:id/documents/:docId`, `/reimbursements/:id/items/:itemId/bill-url`, `/notifications/:id/read`; generic `/files/:id/url` blocks `EMPLOYEE_DOCUMENT`, `PAYSLIP`, `PAYOUT_EXPORT`; read-only restriction on unassigned approval steps. | `phase7-security-matrix.e2e-spec.ts` passing output | `PENDING` |
| **A02:2021 — Cryptographic Failures** | Argon2id password hashing; AES-256-GCM bank encryption (`BANK_ENCRYPTION_KEY` from secret store, masked last 4); private SSE-S3 bucket (anonymous GET → `403`); signed URLs ≤ 300 s; refresh-token rotation + family reuse revocation; double-submit CSRF on web `/auth/refresh`; TLS requirement documented in runbook; authenticated encryption for DB backups. | E2E assertions + MinIO anon `403` check + backup encryption verification | `PENDING` |
| **A03:2021 — Injection** | Parameterized Prisma queries (audit any `$queryRaw` calls for bound parameters, zero string interpolation); CSV/XLSX formula-injection neutralization (`=`, `+`, `-`, `@`, `\t`, `\r`) verified across all Phase 2–7 exports; strict HTML escaping in payslip template (`ADR-0007`). | Code audit note + E2E formula-injection tests + unit escaping test | `PENDING` |
| **A04:2021 — Insecure Design** | Resource-exhaustion protection on report/export endpoints: `report_max_range_days` (`366`), `report_export_max_rows` (`50,000` → `422 EXPORT_TOO_LARGE`), streaming ExcelJS `WorkbookWriter` (`useSharedStrings: false`), bounded pagination; atomic row locks for leave/approvals/payroll/reimbursements; no implicit approvals. | E2E `EXPORT_TOO_LARGE` & range-cap tests + 50k streaming bench + concurrency E2E | `PENDING` |
| **A05:2021 — Security Misconfiguration** | Helmet headers verified; CORS restricted to `WEB_ORIGIN`; global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`); no stack traces in HTTP errors; `prod-init.ts` refuses `DEV_ONLY` / `(0,0)` coordinates; default credentials absent from repo/prod init. | Live HTTP header check + error-format test + `prod-init.ts` guard test | `PENDING` |
| **A06:2021 — Vulnerable and Outdated Components** | Run `pnpm audit --prod` (API, Web, shared) and review Flutter `pubspec.lock` / Gradle dependencies; triage any Critical/High advisories, document mitigations or accepted exceptions (no silent unapproved upgrades without ADR/owner sign-off). | Recorded `pnpm audit` + dependency triage table in `docs/security/owasp-checklist.md` | `PENDING` |
| **A07:2021 — Identification and Authentication Failures** | Account lockout after 5 failed attempts; inactive/deleted user blocked (`401`); identical forgot-password responses; OTP attempt/expiry/rate limiting; forced first-login password change; password policy enforcement. | Phase 1 E2E regression + rate-limit test output | `PENDING` |
| **A08:2021 — Software and Data Integrity Failures** | `pnpm install --frozen-lockfile` in CI; file upload magic-byte MIME verification (`PDF`/`JPG`/`PNG`) + size cap (`413`) + virus-scanner hook; signed Android release AAB verification (no debug key); backup SHA-256 checksum verified before restore. | CI log + magic-byte/size E2E + checksum & AAB signature logs | `PENDING` |
| **A09:2021 — Security Logging and Monitoring Failures** | Append-only `audit_logs` completeness (`DOCUMENT_*` incl. denied & listed, `USER_IMPORT`, `REPORT_EXPORTED`, `PAYSLIP_*`, `PAYOUT_EXPORT_*`); correlation ID propagation; verify application logs & `audit_logs` contain **zero** passwords, OTPs, JWTs, full bank account numbers, file contents, or signed URLs. | E2E audit-count assertions + automated log/DB secret-absence scan | `PENDING` |
| **A10:2021 — Server-Side Request Forgery (SSRF)** | **Explicitly verify** (do not assume) existing Puppeteer `PayslipPdfService` SSRF protections inside Docker API container: `setJavaScriptEnabled(false)`, `setRequestInterception(true)` aborting `http://`, `https://`, `file://` (e.g., `file:///etc/passwd` & local loopback HTTP listener test proving **zero** inbound hit & `%PDF-` output). Confirm no user-controlled URL is fetched by any API endpoint. | Executed Docker SSRF test log (loopback listener `hits=0`, `file://` blocked, `%PDF-` valid) | `PENDING` |

---

## 10. Load-Test Strategy & Evidence (500 Concurrent Users)

- **Tooling:** `apps/api/scripts/load-test-phase7.mjs` using **Node 22 native `fetch` + bounded concurrent pool** (no new npm dependencies or ADRs required).
- **Seed dataset (isolated local/staging DB — never Production):** ≥ 500 synthetic employees across 5 departments, 30 days of finalized attendance, approved leaves, pending approvals (all 4 entity types), approved/paid reimbursements, and 1 locked payroll run.
- **Environment:** Full Docker Compose stack (`api`, `postgres`, `redis`, `minio`) running in `NODE_ENV=production` build mode with recorded CPU/RAM limits.
- **Workload:** 500 concurrent virtual users (pre-authenticated JWT pool to avoid hammering login rate limits during read benchmark) issuing weighted mix across:
  - `GET /api/v1/health`
  - `GET /api/v1/attendance/today`, `GET /api/v1/attendance?from&to`
  - `GET /api/v1/leave/balance`
  - `GET /api/v1/approvals/pending`, `GET /api/v1/approvals/overview`
  - `GET /api/v1/reports/attendance/monthly-summary`
  - `GET /api/v1/reports/attendance`, `/leave`, `/reimbursements`, `/non-working-day-punches`
  - `GET /api/v1/reports/payroll/summary`
  - `GET /api/v1/reports/hr-dashboard` (cold + warm 60 s Redis cache measured separately!)
- **Duration & Target:** 30 s warm-up + 120 s steady state; collect `min`, `p50`, `p95`, `p99`, `max`, RPS, error rate (`< 1%` / `0%` unexpected 5xx).
- **Acceptance Target:** **`p95 < 500 ms`** on read APIs, dashboard, and report endpoints. Record full JSON/markdown output in `docs/performance/phase7-load-test-report.md`.
- **Remediation path if > 500 ms:** Capture `EXPLAIN ANALYZE`, add targeted additive DB index (`0008_phase7_perf_indexes`) or refine N+1 Prisma queries, then re-run and compare.

---

## 11. Backup, Restore & Release Plan

### 11.1 Daily Encrypted PostgreSQL Backups (`scripts/backup-pg.sh` & `scripts/verify-restore-pg.sh`)
- **Authenticated encryption:** Pipe `pg_dump --format=custom` directly into an established authenticated-encryption tool — **`gpg` (OpenPGP with AEAD/MDC integrity protection)** or **`age`** (preferred over unauthenticated AES-CBC).
- **Key management, access control & recovery:** Encryption keys/identities (GPG public/private key or `age` public recipient + offline private identity) are stored **strictly outside Git and outside the backup archive**. Provision public encryption key only to the backup runner (write-only capability); restrict private decryption key to authorized recovery custodians via secret store/offline vault with documented dual-custody recovery steps.
- **Pipeline safety, permissions & failure handling:**
  - Use `set -euo pipefail` and `umask 077` so backups are created with restrictive permissions (`0600`).
  - Write to a staging temp file (`*.part`), clean up partial/failed files automatically via shell `trap` on any pipeline failure, and atomically `mv` into place only after `pg_dump` and encryption both exit `0`.
  - Generate a companion `.sha256` checksum file for the finalized encrypted archive; upload encrypted archive + checksum to a private encrypted off-host/S3 backup prefix.
- **Integrity-checked restore drill (`scripts/verify-restore-pg.sh`):**
  1. Verify `.sha256` checksum **before** attempting decryption or restoration (abort on mismatch).
  2. Decrypt with authenticated verification (abort on tamper/auth failure).
  3. Restore into an **isolated ephemeral database** (`hrms_restore_drill` — never dev/staging/prod).
  4. Verify `prisma migrate status` and row-count parity across core tables (`users`, `attendance`, `leave_requests`, `approvals`, `reimbursement_claims`, `payroll_runs`, `payroll_items`, `payslips`, `audit_logs`).
  5. Drop `hrms_restore_drill` and record actual restore verification output in `docs/RELEASE_RUNBOOK.md`.
- **Distinct retention policies (do NOT conflate):**
  - **`OQ-11` — Employee document & export retention/purge policy:** Remains **OPEN** and a **production blocker**. Soft-delete only; automated permanent purge remains disabled pending Project Owner decision.
  - **Database backup retention policy:** A **separate operational policy** documented in `docs/RELEASE_RUNBOOK.md`. Do **not** treat `OQ-11` as the DB backup retention schedule, do **not** invent an approved retention duration, and do **not** enable automated destructive backup purging without explicit Project Owner approval.

### 11.2 Android Signed Release AAB (`apps/mobile/android/app/build.gradle`)

Separated strictly into **two distinct deliverables**:

- **Deliverable 1 — Release build verification (technical gate):**
  - Enable R8 code shrinking & obfuscation (`minifyEnabled true`, `shrinkResources true`) with `apps/mobile/android/app/proguard-rules.pro`.
  - Wire `signingConfigs.release` reading from untracked `apps/mobile/android/key.properties` (already in `.gitignore`) or secret env vars (`ANDROID_KEYSTORE_PATH`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`) — **never** sign a release build with `signingConfigs.debug` and never commit keystores/passwords.
  - Confirm `applicationId`, `versionCode`, `versionName`, and foreground-only merged manifest permissions (no `ACCESS_BACKGROUND_LOCATION`, `READ_EXTERNAL_STORAGE`, or `READ_MEDIA_IMAGES`).
  - Generate release AAB (`flutter build appbundle --release`) using an approved test or release signing key; verify build configuration and signing certificate fingerprint (`jarsigner -verify` / `keytool -printcert`).
- **Deliverable 2 — Play Store upload readiness (release gate):**
  - Requires an **owner-controlled upload keystore** supplied securely outside Git.
  - Re-build and verify signing configuration & certificate fingerprint directly against that owner-controlled upload keystore (`flutter build appbundle --release`).
  - Complete Play Store Data Safety & foreground-location declaration notes.
  - **If the owner-controlled upload keystore is unavailable:** record it explicitly as an open blocker in `docs/PROGRESS.md` and `docs/RELEASE_RUNBOOK.md` with exact `key.properties` / env setup instructions. **Do NOT claim Play Store upload readiness.**
  - **Actual Play Store upload remains strictly unauthorized** until separately approved by the Project Owner.

### 11.3 Production Deployment Preparation & User Guide
- `docs/RELEASE_RUNBOOK.md`: env/secret store checklist, TLS/HTTPS reverse proxy config, `prod-init.ts --confirm-production-init` sequence (blocked until `OQ-18`), migration step, rollback procedure, monitoring/health checks, Play Store internal testing track checklist.
- `docs/USER_GUIDE.md`: plain-language role-based guide for Employee, Manager, HR, and Admin.
- **No production deployment executed in Phase 7 unless separately authorized after all production blockers clear.**

---

## 12. Risks, Dependencies & Production Blockers

| ID / Item | Status | Impact & Handling |
| --- | --- | --- |
| **`OQ-11`** (Document & export retention/purge policy) | **OPEN — PRODUCTION BLOCKER** | DPDP Act compliance requirement. Soft-delete only; automated permanent purge stays **disabled**. Production release **blocked** until Project Owner records retention schedule. |
| **`OQ-18`** (Production office coordinates & radius) | **OPEN — PRODUCTION BLOCKER** | `prod-init.ts` already refuses `DEV_ONLY` / `(0,0)`. Real owner-approved coordinates required before production bootstrap. |
| **Physical Android device walkthroughs** (`ADR-0006` receipt capture & Phase 6 payslip PDF Intent) | **OPEN — PRE-RELEASE CHECK** | Automated widget/unit tests passed (`17/17`), but host lacks `adb`/attached device. Owner must spot-check camera, gallery, SAF PDF, activity-recreation recovery, and payslip PDF Intent hand-off on a real Android device before Play Store release. |
| **Android upload keystore** | **Owner-supplied before Play upload** | Separates Deliverable 1 (release build verification with approved test/release key) from Deliverable 2 (Play Store upload readiness requiring owner-controlled upload keystore outside Git). Never commit keystore or sign release AAB with debug key. |
| **Database backup retention policy** | **OPEN — separate operational policy** | Distinct from `OQ-11` (employee document/export retention). No approved retention duration assumed; no automated destructive backup purging enabled without Project Owner approval. |
| **500-user load test on single-host Docker Desktop** | Risk | Local WSL2 resource contention can inflate `p95` vs dedicated Linux staging. Record host CPU/RAM specs and tune only real query/index bottlenecks. |
| `OQ-01..OQ-10`, `OQ-13`, `OQ-14`, `OQ-16`, `OQ-17` | OPEN (approved defaults applied) | Already implemented using Roadmap Section 19 defaults; no Phase 7 code blocker. |
| `OQ-05` (Admin payroll aggregates) | OPEN (default applied) | Tile 11 mirrors `GET /reports/payroll/summary`: Admin gets `AGGREGATES_ONLY`, zero per-employee data. |

---

## 13. Acceptance Criteria Mapped to Tests & Evidence

| # | Criterion (Roadmap Section 12) | Verification Test / Script | Evidence Recorded in `docs/PROGRESS.md` |
| --- | --- | --- | --- |
| 1 | Tiles 1–3 satisfy `total = active + inactive` | `phase7.e2e-spec.ts` | Passing assertion output |
| 2 | Tiles 4–6 + `"not working today"` = employed `ACTIVE` users on seed day with holiday, week-off, full-day leave & half-day leave | `phase7-dashboard-reports.spec.ts` + `phase7.e2e-spec.ts` | Passing bucket-precedence & reconciliation output |
| 3 | Tile 10 equals `GET /approvals/overview` row count; ageing split sums to total | `phase7.e2e-spec.ts` | Exact equality assertion |
| 4 | Tile 11 equals payroll run totals & Tile 12 equals reimbursement summary to the paise | `phase7.e2e-spec.ts` | Exact integer-paise equality |
| 5 | Tile 7 equals `monthly-summary` figure for same range | `phase7.e2e-spec.ts` | Exact equality assertion |
| 6 | Employee and Manager receive HTTP `403` on HR dashboard | `phase7-security-matrix.e2e-spec.ts` | `403` assertions |
| 7 | Read APIs, dashboard & reports meet `p95 < 500 ms` with 500 concurrent users | `apps/api/scripts/load-test-phase7.mjs` | `docs/performance/phase7-load-test-report.md` |
| 8 | OWASP Top 10:2021 checks (A01–A10, incl. A06 components, A10 Puppeteer SSRF test, resource exhaustion, upload, doc IDOR, CSV injection) pass | `phase7-security-matrix.e2e-spec.ts` + Docker SSRF probe + `pnpm audit` | `docs/security/owasp-checklist.md` (`PASS`/`FAIL`/`N/A` per category) |
| 9 | Every Section 2.1 permission row (all 18 rows) has a passing negative test | `phase7-security-matrix.e2e-spec.ts` | Row-by-row matrix test output |
| 10 | Full E2E suite green (`phase0`–`phase7`) | `pnpm test:e2e` | Suite/test count & duration |
| 11 | Authenticated-encrypted DB backup (`gpg`/`age`), SHA-256 verification & isolated restore drill verified | `scripts/backup-pg.sh` + `scripts/verify-restore-pg.sh` | Restore parity log in `docs/RELEASE_RUNBOOK.md` |
| 12 | Android release AAB: (D1) R8/ProGuard release build verified (no debug key); (D2) Play Store upload readiness verified against owner-controlled upload keystore (or blocker recorded honestly) | `flutter build appbundle --release` + `jarsigner -verify` / `keytool -printcert` | Separate D1 & D2 evidence (never claim D2 without owner keystore) |
| 13 | Four v1.1 detail reports support JSON/CSV/XLSX, row cap, formula neutralization & `REPORT_EXPORTED` audit | `phase7.e2e-spec.ts` | Passing tests + audit count |
| 14 | OpenAPI + TS/Dart clients regenerated; `pnpm lint`, `pnpm build`, Flutter analyze/test & Docker health green | Workspace commands | Exact exit codes & counts |

---

## 14. Sequential Implementation Steps (After Formal Authorization)

1. **Step 1 — Export Cap Helper & Reuse Prep:** Ensure `Phase5`/`Phase6` report controllers pass dynamic `getExportMaxRows()` and expose clean internal summary helpers for Tiles 11–12.
2. **Step 2 — Four v1.1 Detail Reports (`phase7-reports.controller.ts`):** Implement `/reports/attendance`, `/leave`, `/reimbursements`, `/non-working-day-punches` with JSON/CSV/XLSX exports and privacy rules.
3. **Step 3 — 12-Tile HR Dashboard (`hr-dashboard.service.ts` + endpoint):** Exact bucket precedence, Tile 10 reuse of `ApprovalsService.listOverview()`, Tiles 11–12 exact paise reuse, optional 60 s Redis cache.
4. **Step 4 — OpenAPI & Client Regeneration:** Export `openapi.json`, run `pnpm codegen:clients` & Dart `build_runner`.
5. **Step 5 — Web UI (`/dashboard`, `/reports/details`, `AppShell`):** All 12 tiles, SVG/CSS bar & trend charts, detail report tabs & CSV/XLSX download buttons.
6. **Step 6 — Security Hardening & Matrix Suite:** Write `phase7-security-matrix.e2e-spec.ts` covering all **18 Section 2.1 rows**, run OWASP Top 10:2021 checks (incl. `pnpm audit`, resource-exhaustion caps, and live Docker Puppeteer SSRF loopback/`file://` verification), complete `docs/security/owasp-checklist.md` with honest `PASS`/`FAIL`/`NOT APPLICABLE` statuses.
7. **Step 7 — 500-User Load Test:** Implement `load-test-phase7.mjs`, run against Docker Compose production build, fix any real query/index bottlenecks (adding `0008` only if proven necessary), record `docs/performance/phase7-load-test-report.md`.
8. **Step 8 — Backup/Restore Scripts & Verification:** Create `scripts/backup-pg.sh` & `scripts/verify-restore-pg.sh` using authenticated encryption (`gpg`/`age`), `set -euo pipefail`, `umask 077`, temp-file cleanup trap, and pre-restore `.sha256` verification; keep DB backup retention distinct from `OQ-11`; execute isolated restore drill.
9. **Step 9 — Android R8 & Release AAB Setup (D1 vs D2):** Configure `proguard-rules.pro` and `build.gradle` release signing (from untracked `key.properties` / env vars, never debug key); verify Deliverable 1 (release build + cert check) and Deliverable 2 (Play Store upload readiness only if owner-controlled upload keystore is supplied — otherwise record blocker).
10. **Step 10 — Documentation, Regression & Closure Evidence:** Write `docs/USER_GUIDE.md`, `docs/RELEASE_RUNBOOK.md`, update `.github/workflows/ci.yml` label, run full Phase 0–7 E2E + lint/unit/build/Flutter/Docker checks, record all evidence in `docs/PROGRESS.md` (keeping `OQ-11`, `OQ-18` & physical-device walkthroughs explicitly open as production blockers).

---

## 15. Approval Gate

This plan is **READY FOR PROJECT OWNER REVIEW**. Implementation must wait for separate formal authorization, including confirmation of:
- Zero new npm/Flutter dependencies (pure Node 22 load test + SVG/CSS dashboard charts).
- No upfront schema migration (`0008` only if load test proves a missing index).
- Android release keystore handling (owner-supplied upload keystore outside Git before Play Store build/upload).
- Production deployment remains **blocked** until `OQ-11`, `OQ-18`, and physical Android device walkthroughs are closed.
