# Phase 2 Implementation Plan — Attendance and Geofencing

**Status:** APPROVED (Project Owner Approved 2026-12-22; ADR-0005 ACCEPTED 2026-12-22 — `exceljs`)  
**Target Phase:** Phase 2 — Attendance and Geofencing (Weeks 4–5)  
**Governing Specification:** `HRMS_MVP_Master_Roadmap_v2.0.md` (Sections 0, 2, 2.1, 3, 4, 5, 6, 7.1, 7.6, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19)  
**Accepted ADRs Respected:** `ADR-0001-monorepo-tooling.md`, `ADR-0002-security-crypto.md`, `ADR-0003-infra-adapters.md`, `ADR-0004-phase1-http-upload-csv.md`  
**Phase 1 Baseline:** Complete & Accepted (2026-12-22; all Phase 0 & 1 acceptance criteria PASS on `phase-0-foundation`, `0001_init` + `0002_phase1_auth_and_files` applied)

---

## 1. Objective & Scope Boundary

Phase 2 delivers server-verified, geofenced attendance tracking (check-in and check-out), mock-location and freshness checks, employment-period enforcement (`NOT_EMPLOYED_ON_DATE`), today/weekly/monthly employee views, manager team attendance view, HR/Admin direct correction (with mandatory reason and locked-payroll safeguard), BullMQ nightly auto-mark job, extra punch-location assignment (`user_locations`), and the two Phase 2 read-only attendance reports with JSON/CSV/XLSX export, across backend API, OpenAPI clients, Web, and Flutter Android.

### Strictly In Scope (Roadmap Section 12 — Phase 2)
1. **Attendance Core (`attendance` module):**
   - `POST /api/v1/attendance/check-in` and `POST /api/v1/attendance/check-out` with strict server-side verification: consent accepted (`location_consent_at`), `allow_web_attendance` check for `WEB` source, employment-period check (`NOT_EMPLOYED_ON_DATE`), `is_mock` rejection + audit, `accuracy_m <= max_accuracy_m` (default `50`), `captured_at` within ±2 minutes of server time, Haversine distance ≤ `radius_m` against `primary_location` ∪ active `user_locations`, Play Integrity adapter hook (`require_play_integrity`, default `false`).
   - Server UTC time authority (`check_in_at`, `check_out_at` = server receive time; client time never stored as punch time).
   - Single punch pair per company-local calendar date (`UNIQUE(user_id, date)`), check-out requires prior check-in on the same company-local date.
   - Worked-minutes threshold calculation without pre-rounding: `PRESENT` (≥ `full_day_minutes`, 480), `HALF_DAY` (≥ `half_day_minutes`, 240), `ABSENT` (< 240).
   - Non-working-day punch handling: punching on `LEAVE`, `WEEKOFF`, or `HOLIDAY` preserves calendar classification as `status`, stores real `worked_minutes`, and sets `worked_on_non_working_day = true`.
   - Views: `GET /api/v1/attendance/today`, `GET /api/v1/attendance?from&to`, `GET /api/v1/attendance/summary?month=YYYY-MM` (own), `GET /api/v1/attendance/team` (Manager direct reports only; HR/Admin all).
   - HR/Admin direct correction: `PATCH /api/v1/attendance/:id/correct` (mandatory `reason`, `source = ADMIN_CORRECTION`, recomputes `worked_minutes` & `status`, audit `ATTENDANCE_CORRECTED` with before/after + reason; creates `payroll_adjustments` row instead of modifying locked runs when a `LOCKED`/`PUBLISHED` payroll run exists for the month).
   - Extra punch-location assignment (`user_locations`, table already in `0001_init`): `GET /api/v1/users/:id/locations` and `PUT /api/v1/users/:id/locations` (Admin write, HR/Admin read, audit-logged) inside existing `users` module.
2. **Nightly Auto-Mark Job (BullMQ on existing Redis):**
   - Repeatable job scheduled just after company-local midnight (`00:05`, timezone from `company_time_zone` setting, default `Asia/Kolkata`) processing the day that just ended for every `ACTIVE` user within `[date_of_joining, date_of_exit]`:
     - No punch: `HOLIDAY` → `WEEKOFF` (baseline `users.default_weekly_off_day` / setting default, or approved `weekoff_assignments`) → `LEAVE` (approved `leave_requests`) → `ABSENT`.
     - Check-in without check-out: `missed_check_out = true`, `status = HALF_DAY`.
     - Completed punch pair: compute `status` from unrounded `worked_minutes` (preserving `LEAVE`/`WEEKOFF`/`HOLIDAY` when `worked_on_non_working_day = true`).
   - Idempotent (`upsert` keyed on `(user_id, date)`), safe to re-run manually for verification/recovery.
3. **Attendance Reports & Exports (`reports` module — Section 7.6):**
   - `GET /api/v1/reports/attendance/monthly-summary?month=YYYY-MM` (HR, Admin, Manager direct reports only — ignores out-of-scope `user_id`; filters `department_id`, `user_id`, `attendance_status`; finalised days only with `as_of`; `attendance_pct` excluding `LEAVE`, `WEEKOFF`, `HOLIDAY`).
   - `GET /api/v1/reports/attendance/department-wise?from&to&department_id` (HR, Admin only; Manager/Employee `403`).
   - `?format=json` (default), `csv` (UTF-8 BOM, formula-injection neutralised for leading `=`, `+`, `-`, `@`), or `xlsx` (via ADR-0005 approved library).
   - Enforce `report_max_range_days` (366) and `report_export_max_rows` (50,000 → HTTP `422 EXPORT_TOO_LARGE`).
   - Write one `REPORT_EXPORTED` audit entry per CSV/XLSX export (actor, report name, filters, row count; zero row data).
4. **OpenAPI & Client Regeneration (`packages/shared`):**
   - Export updated `openapi/openapi.json` and regenerate TypeScript (`schema.d.ts`) and Dart (`hrms_api_client` via `build_runner`) clients.
5. **Web & Android UI (Section 11 design tokens & components):**
   - **Web (`apps/web`):** `/attendance` (today check-in/out card using browser geolocation when `allow_web_attendance` is true, Week/Month toggle, calendar status chips, day detail modal), `/attendance/team` (Manager/HR/Admin list + HR/Admin direct correction modal with mandatory reason), `/reports/attendance` (Monthly Summary & Department-Wise tabs, filters, CSV/XLSX downloads, `as_of` label), Admin extra-location assignment UI on `/employees/[id]`, updated `AppShell` nav.
   - **Android (`apps/mobile`):** Foreground-only permissions in `AndroidManifest.xml` (`ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION` — explicitly **no** `ACCESS_BACKGROUND_LOCATION`), `geolocator` service wrapper (GPS-off/permission-denied blocking UX with `'Enable location'`), *Home* tab (greeting, today status card, big Check-in/Check-out button, `'Within range of <location name>'` chip), *Attendance* tab (Week/Month toggle, status dots, summary tiles, day detail sheet with non-working-day marker), read-only offline cache of last-loaded attendance (check-in strictly blocked offline), Manager *Team Attendance* view.

### Strictly Out of Scope for Phase 2 (Deferred to Phases 3–7 / Section 16–17)
- Employee attendance-correction request workflow (`attendance_corrections` create/list + Manager → HR approval engine), `GET /reports/attendance/corrections-summary`, and Holiday admin CRUD console → **Phase 3** (Phase 2 only reads `holidays` and `leave_requests` tables created in `0001_init`).
- Week-off swap request/approval workflow → **Phase 4** (Phase 2 nightly job reads `weekoff_assignments` if present).
- Reimbursements → **Phase 5**.
- Payroll calculation/lock/payout/payslips → **Phase 6** (Phase 2 only inserts a `payroll_adjustments` hook note/record if HR corrects an already-locked month).
- HR 12-tile dashboard & v1.1 detail reports (`/reports/attendance`, `/reports/non-working-day-punches`) → **Phase 7**.
- Overnight shifts, multiple punch pairs per day, biometric integrations, background GPS tracking, comp-off/overtime pay, custom report builder, scheduled/emailed reports → **Out of scope (Section 16)**.

---

## 2. Unresolved Open Questions & Dependency Analysis (Section 19)

| OQ ID | Question | Default Applied in Phase 2 | Genuine Blocker? | Impact / Governance Action |
| --- | --- | --- | --- | --- |
| **OQ-14** | Attendance percentage formula? | `(PRESENT + 0.5 × HALF_DAY) ÷ (PRESENT + HALF_DAY + ABSENT) × 100` (`LEAVE`, `WEEKOFF`, `HOLIDAY` excluded from denominator; 0 when denominator is 0). | **No** (default applied) | Implemented in `reports` summary service and unit-tested with hand-computed cases. |
| **OQ-15** | Which XLSX library? | Decided by `docs/adr/ADR-0005-xlsx-export-library.md` before installation (Section 3, 18.5). | **Yes — gates XLSX install & export step only** (does not block core attendance coding) | Author `ADR-0005` in Step 1 and obtain project-owner acceptance before `pnpm add`. |
| **OQ-17** | Reject punches outside employment period? | Yes: return `NOT_EMPLOYED_ON_DATE` and write no attendance row (audit-logged). | **No** (default applied) | Enforced on both `check-in` and `check-out`, matching nightly job bounds. |
| **OQ-18** | Production office location coordinates? | Dev/CI uses `DEV_ONLY_OFFICE` (`0,0`, radius `100 m`); `prod-init.ts` blocks placeholders. | **No for Phase 2 dev** (**Required before Production deploy**) | Keep `OPEN` in `docs/OPEN_QUESTIONS.md`. |

---

## 3. Dependency & ADR Requirements (Section 18.5)

Existing accepted dependencies already cover nearly all of Phase 2:
- **Queue / Nightly Job:** `bullmq@^5.51.0` and `ioredis@^5.6.1` are already installed in `apps/api/package.json` (`ADR-0003`). No `@nestjs/bullmq` or `@nestjs/schedule` dependency is needed — BullMQ's native `Queue`, `Worker`, and `upsertJobScheduler` run directly inside a small NestJS `OnModuleInit`/`OnModuleDestroy` provider.
- **Android Geolocation:** `geolocator@^13.0.2` is already installed in `apps/mobile/pubspec.yaml`.
- **CSV Export:** Implemented in pure TypeScript with UTF-8 BOM and `neutralizeCsvCell` from `crypto.util.ts` — zero extra dependency.
- **Play Integrity:** Abstracted behind a `PlayIntegrityVerifier` interface (`NoopPlayIntegrityVerifier` default when `require_play_integrity = false`); no Google Play Integrity library added in Phase 2 unless requested.
- **Offline Read Cache (Android):** Cached JSON snapshot persisted via existing `flutter_secure_storage` (or keep small latest-payload cache without adding `shared_preferences` / `sqflite`!). Avoids any unapproved Flutter dependency!

**One New ADR Required Before XLSX Install:**
- **`docs/adr/ADR-0005-xlsx-export-library.md`** (resolves `OQ-15`, anticipated by Master Roadmap Section 3 & Section 18.5).
  - Proposed candidate: `exceljs` (MIT license, actively widely used, native Node buffer streaming/generation, cell formatting, zero native binaries) vs `xlsx` (SheetJS community tarball lagged on npm with historical CVEs) vs `write-excel-file` (lighter write-only option).
  - **Gate:** Do **not** install the XLSX package until `ADR-0005` is formally marked `ACCEPTED` by the project owner.

---

## 4. Database & Forward-Only Migration Strategy

Tables created in `0001_init` already contain every column needed by Phase 2:
- `attendance` (all check-in/out coords, accuracy, location FK, distance, status, `worked_minutes`, `missed_check_out`, `worked_on_non_working_day`, `is_mock_location_flag`, `device_id`, `source`, `UNIQUE(user_id, date)`)
- `user_locations` (`UNIQUE(user_id, location_id)`)
- `holidays`, `leave_requests`, `weekoff_assignments`, `weekoff_policy`, `payroll_runs`, `payroll_adjustments`, `settings`, `audit_logs`.

Phase 2 adds **one small, additive, forward-only migration** (`0003_phase2_attendance_indexes`):
1. `CREATE INDEX "attendance_date_status_idx" ON "attendance"("date", "status");` — speeds up nightly job verification, team views, monthly summary, and department-wise range aggregations.
2. `0001_init/migration.sql` and `0002_phase1_auth_and_files/migration.sql` are **never edited**.
3. Verified on both (a) a clean ephemeral DB (`0001_init` → `0002` → `0003`) and (b) existing seeded `hrms_dev` (preserving all Phase 0/1 data).

---

## 5. Backend Architecture & API Specifications (`/api/v1`)

All modules follow Section 4 modular-monolith layout (`apps/api/src/attendance/`, `apps/api/src/reports/`, plus `user_locations` routes inside existing `apps/api/src/users/`). No new unapproved top-level module is introduced. All constructors use explicit `@Inject(...)` and all Swagger decorators specify explicit `type:` / `@ApiBody(...)` / `@ApiParam(...)` for `tsx` compatibility.

### 5.1 Geofence, Threshold & Date Helpers (`apps/api/src/attendance/geofence.util.ts`)
Pure, unit-tested functions:
- `haversineDistanceMeters(lat1, lng1, lat2, lng2): number` (Earth radius `6_371_000 m`).
- `findMatchingLocation(lat, lng, locations)`: returns the closest allowed active location whose `radiusM` contains `(lat, lng)`, plus the closest overall location & distance (so rejection messages report exact distance in metres).
- `computeWorkedMinutes(checkInAt, checkOutAt): number` (`Math.max(0, Math.floor((out - in) / 60000))`, unrounded before threshold comparison).
- `classifyWorkedMinutes(workedMinutes, fullDayMinutes, halfDayMinutes): AttendanceStatus` (`PRESENT` / `HALF_DAY` / `ABSENT`).
- `resolveCalendarDayClassification(opts)`: strict precedence `HOLIDAY` → `WEEKOFF` (approved swap or baseline day) → `LEAVE` (approved full-day leave) → `null` (working day).
- `isWithinEmploymentPeriod(localDate, dateOfJoining, dateOfExit): boolean` (inclusive).
- `getCompanyLocalMonthBounds(month, timeZone)` and `formatUtcToLocalDate(utcDate, timeZone)` using `Intl.DateTimeFormat('en-CA', { timeZone })`.

### 5.2 Punch Verification Pipeline (`POST /attendance/check-in` & `/check-out`)
Shared DTO: `{ lat, lng, accuracy_m, captured_at, device_id?, is_mock, source?: 'APP' | 'WEB', play_integrity_token? }`.

Strict server-side sequence (every rejection writes `ATTENDANCE_PUNCH_REJECTED` audit row with reason/distance/device, and writes **no** `attendance` row):
1. User must be `ACTIVE` and not soft-deleted (already enforced by `JwtAuthGuard`).
2. `location_consent_at` must be non-null; otherwise `403 FORBIDDEN` (`Location consent must be accepted before marking attendance`).
3. If `source === 'WEB'`, verify `settings.allow_web_attendance === true`; otherwise `403 FORBIDDEN`.
4. Determine `serverNow = new Date()` and `localDate = getCompanyLocalDate(companyTimeZone, serverNow)`.
5. **Employment period (`OQ-17`):** verify `isWithinEmploymentPeriod(localDate, user.dateOfJoining, user.dateOfExit)`; otherwise `422 NOT_EMPLOYED_ON_DATE`.
6. **Device attestation (when `require_play_integrity === true` and `source === 'APP'`):** call `PlayIntegrityVerifier.verify(token)`. Failure → `403 LOCATION_VERIFICATION_FAILED`.
7. **Mock location:** if `dto.is_mock === true`, reject `422 LOCATION_VERIFICATION_FAILED` (`reason: 'MOCK_LOCATION'`).
8. **Accuracy:** if `dto.accuracy_m < 0 || dto.accuracy_m > max_accuracy_m` (default `50`), reject `422 LOCATION_VERIFICATION_FAILED` (`reason: 'LOW_ACCURACY'`).
9. **Freshness:** if `|serverNow.getTime() - Date.parse(dto.captured_at)| > 120_000`, reject `422 LOCATION_VERIFICATION_FAILED` (`reason: 'STALE_LOCATION'`).
10. **Geofence:** fetch `primary_location` ∪ active `user_locations` (only `isActive = true, deletedAt = null`). If none match Haversine `distance <= radiusM`, reject `422 LOCATION_VERIFICATION_FAILED` (`reason: 'OUTSIDE_GEOFENCE'`, `details: { distanceM, nearestLocationName, radiusM }`).
11. **Write inside `prisma.$transaction`:**
    - **Check-in:** check existing row for `(userId, localDate)`. If `checkInAt` already set → `409 CONFLICT` (`Already checked in today`). Check calendar classification (`HOLIDAY`, `WEEKOFF`, `LEAVE`). If classified, preserve that `status` and set `workedOnNonWorkingDay = true`; else set `status = PRESENT` (provisional until check-out/nightly finalisation). Always store `checkInAt = serverNow` (UTC). Catch Prisma `P2002` race → `409 CONFLICT`. Audit `ATTENDANCE_CHECK_IN`.
    - **Check-out:** require existing row with `checkInAt != null` on `localDate` (else `409 CONFLICT` / `400`). If `checkOutAt != null` → `409 CONFLICT` (`Already checked out today`). Compute `workedMinutes = computeWorkedMinutes(row.checkInAt, serverNow)`. If `row.workedOnNonWorkingDay` is false, set `status = classifyWorkedMinutes(workedMinutes, fullDayMinutes, halfDayMinutes)`; else keep `row.status`. Clear `missedCheckOut = false`. Store `checkOutAt = serverNow`. Audit `ATTENDANCE_CHECK_OUT`.

### 5.3 Endpoints Summary

| Endpoint | Roles | Notes |
| --- | --- | --- |
| `POST /api/v1/attendance/check-in` | Any active authenticated | Server-verified punch; returns record + `matchedLocationName` + `distanceM`. |
| `POST /api/v1/attendance/check-out` | Any active authenticated | Same server checks; requires check-in on same company-local date. |
| `GET /api/v1/attendance/today` | Any active authenticated | Returns today's row (or `null`), allowed locations summary (id, name, lat, lng, radiusM), `consentRequired`, `webAttendanceAllowed`, `maxAccuracyM`, server UTC time. |
| `GET /api/v1/attendance?from&to` | Any active authenticated | Own attendance rows (max range `report_max_range_days`). |
| `GET /api/v1/attendance/summary?month=YYYY-MM` | Any active authenticated | Own monthly counts (`present`, `halfDay`, `absent`, `leave`, `weekoff`, `holiday`, `missedCheckOut`, `workedOnNonWorkingDay`, `totalWorkedMinutes`, `totalWorkedHours`, `attendancePct`, `asOf`). |
| `GET /api/v1/attendance/team` | `MANAGER`, `HR`, `ADMIN` | Filters: `date` or `from`/`to`, `department_id`, `user_id`, `status`. Manager **strictly scoped to direct reports** (non-report `user_id` → `403` or empty per filter rule; reject out-of-scope `user_id` with `403` on direct query, filter team list to direct reports). Employee → `403`. |
| `PATCH /api/v1/attendance/:id/correct` | `HR`, `ADMIN` | Body: `{ check_in_at?, check_out_at?, status?, reason }` (`reason` mandatory, min 5 chars). Validates timestamps fall on `row.date` (company-local) and `check_out_at >= check_in_at`. Recomputes `workedMinutes`, `missedCheckOut`, `status` (unless non-working day classification preserved). Sets `source = ADMIN_CORRECTION`. If month's `payroll_run` is `LOCKED` or `PUBLISHED`, refuses modifying payroll item and records a pending `payroll_adjustments` notice/flag (full `PAID_DAYS` valuation deferred to Phase 6 `OQ-12`). Audits `ATTENDANCE_CORRECTED` with `before`, `after`, `reason`. |
| `GET /api/v1/users/:id/locations` | `HR`, `ADMIN` | Lists primary + extra assigned punch locations. |
| `PUT /api/v1/users/:id/locations` | `ADMIN` | Replaces extra `user_locations` for user; validates all IDs active; audits `USER_LOCATIONS_UPDATED`. |
| `GET /api/v1/reports/attendance/monthly-summary` | `HR`, `ADMIN`, `MANAGER` (team) | Query: `month=YYYY-MM`, `department_id?`, `user_id?`, `attendance_status?`, `format=json\|csv\|xlsx`. Finalised days only (`< today` company-local), includes `as_of`. Manager always scoped to direct reports even if another `user_id` is sent (returns only matching direct reports, i.e., empty if `user_id` is not a direct report!). |
| `GET /api/v1/reports/attendance/department-wise` | `HR`, `ADMIN` | Query: `from`, `to`, `department_id?`, `format=json\|csv\|xlsx`. Employee/Manager → `403`. Aggregated counts + headcount per department (`Unassigned` fallback if missing). |

### 5.4 Nightly Auto-Mark Job (`apps/api/src/attendance/attendance-nightly.service.ts`)
- **Queue:** BullMQ queue `attendance-nightly` backed by `config.redisUrl` (existing `ADR-0003` Redis).
- **Schedule:** `upsertJobScheduler('nightly-attendance-mark', { pattern: '5 0 * * *', tz: companyTimeZone })` (runs daily at `00:05` company-local time for `yesterday`).
- **Execution (`processDate(targetDateStr)`):**
  - Queries all `ACTIVE`, non-deleted users with `dateOfJoining <= targetDate && (dateOfExit IS NULL || dateOfExit >= targetDate)`.
  - Batch-loads `holidays`, approved `weekoff_assignments`, approved `leave_requests` covering `targetDate`, and existing `attendance` rows for `targetDate`.
  - For each user:
    - No existing row: insert row with precedence `HOLIDAY` → `WEEKOFF` (swap or baseline weekday) → `LEAVE` → `ABSENT`, `workedMinutes: 0`, `source: APP`.
    - Existing row with `checkInAt != null && checkOutAt == null`: set `missedCheckOut = true` and `status = HALF_DAY` (unless non-working day classification preserved).
    - Existing row with both `checkInAt` & `checkOutAt`: compute `workedMinutes` & `status` (unless `workedOnNonWorkingDay = true`).
  - Idempotent: safe to re-run without duplicates or corrupting manual `ADMIN_CORRECTION` rows (`ADMIN_CORRECTION` rows are skipped during auto-recompute unless un-punched).
  - Logs summary counts (`processed`, `created`, `missedCheckOut`, `finalized`) via `AppLoggerService`.
  - Graceful shutdown: closes BullMQ `Worker` & `Queue` in `onModuleDestroy()`.
  - Disabled automatically under `NODE_ENV=test` (tests invoke `processDate(date)` directly for deterministic execution).

### 5.5 Audit Actions Added to `packages/shared/src/constants/index.ts`
- `ATTENDANCE_CHECK_IN`
- `ATTENDANCE_CHECK_OUT`
- `ATTENDANCE_PUNCH_REJECTED`
- `ATTENDANCE_CORRECTED`
- `USER_LOCATIONS_UPDATED`
- `REPORT_EXPORTED`

### 5.6 Security Controls
- All routes protected by global `JwtAuthGuard` + explicit `@Roles(...)`.
- Server-only time, geofence, accuracy, freshness, mock-location, and employment-period authority.
- Consent enforcement (`location_consent_at`) server-side on punch endpoints.
- Strict Manager direct-report scoping on `GET /attendance/team` and `GET /reports/attendance/monthly-summary` (no IDOR or cross-team leakage even when arbitrary `user_id` is supplied).
- CSV formula-injection neutralisation (`=`, `+`, `-`, `@`, tab, CR) on every exported cell; UTF-8 BOM on CSV; row cap `report_export_max_rows` (50,000 → `422 EXPORT_TOO_LARGE`); range cap `report_max_range_days` (366 → `400 VALIDATION_ERROR`).
- No background GPS tracking anywhere on Android or Web.
- No sensitive fields (bank, emergency contact, documents) exposed in attendance or report responses.

---

## 6. Web & Android UI Implementation Scope (Section 11)

All screens reuse Phase 1 Section 11 design tokens (`#1F4EA3`, `#163A7A`, `#16A394`, `#2E7D32`, `#ED8B00`, `#C62828`, `#F6F8FB`, `#FFFFFF`, `#1B2430`, `#5E6B7A`, `#E1E6EE`, `#6A4FB3`), fixed status colors (`PRESENT`=green, `ABSENT`=red, `HALF_DAY`=amber, `LEAVE`=blue, `WEEKOFF`=purple, `HOLIDAY`=grey), `DD MMM YYYY` dates, 12-hour AM/PM times, light theme, loading skeletons, empty states, error-retry banners, and ≥48 dp touch targets.

### 6.1 Web Application (`apps/web`)
- **`/attendance` (all roles):** Today's status card with browser Geolocation Check-in / Check-out (disabled when `allow_web_attendance` is false or browser denies location), location range chip (`Within range of <location name>`), Week/Month toggle, color-coded status calendar, summary tiles, day detail modal showing punch timestamps, location name, distance, and `Worked on non-working day` badge.
- **`/attendance/team` (Manager, HR, Admin):** Date/range & department filters, team attendance table, HR/Admin **Correct** modal (`check_in_at`, `check_out_at`, mandatory `reason`).
- **`/reports/attendance` (HR, Admin, Manager — *Monthly Summary* tab; HR/Admin only — *Department-Wise* tab):** Filters (`month` / `from`–`to`, `department_id`, `attendance_status`), `as_of` notice, `attendance_pct` display, **Export CSV** and **Export XLSX** buttons (streaming blob download via authenticated `apiFetch`).
- **`/employees/[id]` (Admin):** Add **Extra Punch Locations** multi-select card wired to `PUT /api/v1/users/:id/locations`.
- **`AppShell` navigation:** Add role-gated links for *Attendance*, *Team Attendance*, and *Attendance Reports*.

### 6.2 Android Application (`apps/mobile`)
- **`AndroidManifest.xml`:** Declare `ACCESS_FINE_LOCATION` and `ACCESS_COARSE_LOCATION` only (no `ACCESS_BACKGROUND_LOCATION`).
- **`lib/core/location/location_service.dart`:** Wraps `geolocator`: checks GPS enabled & precise permission; returns typed state (`ready`, `permissionDenied`, `permissionPermanentlyDenied`, `serviceDisabled`); reads `Position` with `LocationAccuracy.high` exposing `isMocked`, `accuracy`, `latitude`, `longitude`, `timestamp`.
- **Blocking permission UX:** If GPS is off or permission denied, show clear blocking card with `'Enable location'` / `'Open settings'` action and keep Check-in/Check-out disabled.
- **Home tab (`lib/features/home/home_screen.dart`):** Greeting, today's status card, big ≥48 dp Check-in / Check-out button, live range chip (`Within range of <location name>` or distance error), offline banner (disables punch while offline!).
- **Attendance tab (`lib/features/attendance/attendance_screen.dart`):** Week/Month toggle, calendar/list with fixed status dots, summary tiles (`Present`, `Absent`, `Half-day`, `Leave`, `Week-off`, `Holiday`, `Total hrs`), tap-a-day detail sheet (`worked_on_non_working_day` badge, punch times in 12h AM/PM, matched location), read-only cache of last-loaded attendance in `flutter_secure_storage` for offline viewing.
- **Team Attendance screen (`lib/features/attendance/team_attendance_screen.dart`):** Reachable from Profile/Home for `MANAGER`/`HR`/`ADMIN`.

---

## 7. Test Coverage & Verification Strategy (Section 18.1 & 18.4)

1. **Unit Tests (`apps/api/test/unit/phase2-geofence-reports.spec.ts`):**
   - `haversineDistanceMeters`: identical point (`0 m`), exact boundary (`99.5 m` inside `100 m`, `100.5 m` outside `100 m`), multi-location closest match.
   - `computeWorkedMinutes` & `classifyWorkedMinutes`: `479` → `HALF_DAY` (never rounded up to `480`), `480` → `PRESENT`, `239` → `ABSENT`, `240` → `HALF_DAY`.
   - `resolveCalendarDayClassification` precedence: `HOLIDAY` > `WEEKOFF` > `LEAVE` > working day.
   - `isWithinEmploymentPeriod`: day before joining, joining date, exit date, day after exit.
   - `attendance_pct` on 3 hand-computed cases (incl. month with `LEAVE` + `HOLIDAY` + `WEEKOFF` + `HALF_DAY`, and zero-denominator case).
   - CSV formula-injection neutralisation (`=`, `+`, `-`, `@`) & UTF-8 BOM.
2. **Integration & API E2E Tests (`apps/api/test/integration/phase2.e2e-spec.ts` on real Docker Postgres + Redis):**
   - Geofence rejection scenarios (each asserts HTTP `422` + `LOCATION_VERIFICATION_FAILED` + **zero** DB rows written + `ATTENDANCE_PUNCH_REJECTED` audit row): `is_mock: true`, `accuracy_m: 51`, stale `captured_at` (> 2 min), outside radius (with distance returned).
   - Employment period (`OQ-17`): punch before `date_of_joining` and after `date_of_exit` → `422 NOT_EMPLOYED_ON_DATE`, no row written.
   - Consent gate & `allow_web_attendance = false`: returns `403`.
   - Server-time authority: sending forged client `captured_at` offset by ±1 min stores server UTC receive time.
   - Double check-in race/duplicate → `409 CONFLICT`; check-out without check-in → `409 CONFLICT`; extra `user_locations` punch succeeds.
   - Non-working-day punch (on seeded holiday/week-off): keeps `HOLIDAY`/`WEEKOFF` status, records `worked_minutes`, sets `worked_on_non_working_day = true`.
   - Nightly job `processDate`: verifies `HOLIDAY` / `WEEKOFF` / `LEAVE` / `ABSENT` precedence, missed check-out → `missed_check_out = true` & `HALF_DAY`, completed pair threshold classification, idempotency on re-run, and skips `ADMIN_CORRECTION` rows.
   - HR/Admin direct correction (`PATCH /attendance/:id/correct`): mandatory reason (`400` without), recomputes status & `worked_minutes`, writes `ATTENDANCE_CORRECTED` audit row; Employee & Manager get `403`.
   - Reports reconciliation & exports:
     - Monthly summary counts equal `GET /attendance?from&to` aggregation; department-wise totals equal sum of employees.
     - `attendance_pct` matches hand-computed fixture.
     - Manager calling `monthly-summary` with non-report `user_id` receives zero out-of-scope rows; Manager/Employee calling `department-wise` get `403`.
     - CSV export neutralises leading `=`, includes UTF-8 BOM, writes exactly 1 `REPORT_EXPORTED` audit row with zero row data.
     - XLSX export returns valid `.xlsx` bytes & writes 1 `REPORT_EXPORTED` audit row (after `ADR-0005` accepted).
     - `report_max_range_days` exceeded → `400`; `report_export_max_rows` guard verified.
   - Negative RBAC matrix for every Phase 2 endpoint (Employee/Manager/HR/Admin).
3. **Web & Android Verification:**
   - `pnpm lint`, `pnpm test`, `pnpm test:e2e`, `pnpm build` (all `@hrms/shared`, `@hrms/api`, `@hrms/web` routes).
   - `flutter analyze --no-pub --suppress-analytics`, `flutter test --no-pub --suppress-analytics` (widget tests for `HomeScreen` range chip/GPS-off state, `AttendanceScreen` summary tiles/week-month toggle, `TeamAttendanceScreen`), and `flutter build apk --debug --no-pub --suppress-analytics`.
   - Docker Compose rebuild (`api` + `web`) & live endpoint smoke check.

---

## 8. Phase 2 Acceptance Criteria (Roadmap Section 12 — Word-for-Word Baseline)

Phase 2 is complete **only** when every criterion below passes with recorded evidence in `docs/PROGRESS.md`:
1. Check-in is rejected (no row written) when location is off, inaccurate, mocked, stale, or outside radius.
2. Changing the phone clock does not change the stored punch time (server time is authoritative).
3. Weekly and monthly views match the database.
4. HR can fix a missed check-out via `PATCH /attendance/:id/correct` (mandatory reason, audit-logged).
5. Unit tests pass for Haversine distance and worked-minute thresholds.
6. For the seed/fixture dataset, each employee's monthly-summary counts equal the aggregation of `GET /attendance?from&to` for the same month, and department-wise totals equal the sum of their employees.
7. `attendance_pct` matches the Section 7.6 formula on three hand-computed cases (including a month with leave and a holiday).
8. A punch before `date_of_joining` or after `date_of_exit` returns `NOT_EMPLOYED_ON_DATE` and writes no row.
9. A Manager's report (`monthly-summary`) and team view contain only direct reports even when `user_id` of a non-report is sent; Manager/Employee get `403` on `department-wise`.
10. CSV export neutralises a cell starting with `=` and writes one `REPORT_EXPORTED` audit row; XLSX export works after `ADR-0005` approval.
11. OpenAPI spec and TS/Dart clients regenerated; negative RBAC tests pass; lint, unit, E2E, Web build, Flutter analyze/test/APK, and Docker Compose stack are all green.

---

## 9. Implementation Sequence (Post-Approval)

1. **Step 1 — ADR-0005 (XLSX Library):** Author `docs/adr/ADR-0005-xlsx-export-library.md` (`OQ-15`) for project-owner acceptance, then install the approved package only after acceptance.
2. **Step 2 — Shared Constants & Migration:** Add Phase 2 `AUDIT_ACTIONS` to `packages/shared`; create & verify forward-only `0003_phase2_attendance_indexes` migration on clean and seeded DBs.
3. **Step 3 — Geofence Helpers & `user_locations`:** Implement `geofence.util.ts` + `GET/PUT /users/:id/locations` inside `users` module.
4. **Step 4 — Attendance Core & Direct Correction:** Implement `attendance` module (`check-in`, `check-out`, `today`, list, `summary`, `team`, `PATCH /:id/correct` with locked-payroll hook).
5. **Step 5 — Nightly Auto-Mark Job:** Implement BullMQ `attendance-nightly` queue/worker (`00:05` company-local tz, idempotent upsert).
6. **Step 6 — Attendance Reports & Exports:** Implement `reports` module (`monthly-summary`, `department-wise`, JSON/CSV/XLSX with BOM, formula neutralisation, row/range caps, `REPORT_EXPORTED` audit).
7. **Step 7 — OpenAPI & Client Regeneration:** Export `openapi.json` and regenerate TS + Dart clients (`build_runner`).
8. **Step 8 — Web & Android UI:** Add `AndroidManifest.xml` foreground permissions, `LocationService`, Flutter Home/Attendance/Team screens + offline cache, and Web `/attendance`, `/attendance/team`, `/reports/attendance`, extra-location assignment.
9. **Step 9 — Full Verification & Evidence:** Run all unit, E2E, negative RBAC, geofence, CSV/XLSX, build, Docker, and Flutter checks; record PASS/FAIL evidence in `docs/PROGRESS.md`.
