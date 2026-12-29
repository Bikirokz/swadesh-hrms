# Phase 4 Implementation Plan — Week-off Management (Swap Model)

**Status:** APPROVED — Project Owner Approval, 2026-12-22 (Executing Steps 1–6)  
**Target Phase:** Phase 4 — Week-off Management (Week 9)  
**Governing Specification:** `HRMS_MVP_Master_Roadmap_v2.0.md` (Sections 0, 2, 2.1, 3, 4, 5, 7.1, 7.2, 7.3, 8, 8.1, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19)  
**Accepted ADRs Respected:** `ADR-0001-monorepo-tooling.md`, `ADR-0002-security-crypto.md`, `ADR-0003-infra-adapters.md`, `ADR-0004-phase1-http-upload-csv.md`, `ADR-0005-xlsx-export-library.md`  
**Phase 3 Baseline:** OWNER ACCEPTED / CLOSED (2026-12-22; `0001`–`0004` applied; `4/4` E2E suites `23/23` PASS; unit `30/30` PASS; Flutter `9/9` PASS; Docker stack healthy)

---

## 1. Objective & Strict Scope Boundary

Phase 4 implements **Week-off Management using the approved swap model** (single-step `HR` approval through the **existing shared Approval Engine**), integrates approved swaps and revocations with attendance classification and leave day counting, exposes the complete Week-off API across OpenAPI TS/Dart clients, and delivers the Web and Android UI following Section 11 design tokens (fixed purple `#6A4FB3` for `WEEKOFF`).

### Strictly In Scope (Roadmap Section 12 — Phase 4)
1. **Week-off Module (`apps/api/src/weekoff/`):**
   - Pure calculation & validation utility (`weekoff.util.ts`): Mon–Sun week boundary (`week_start_date`), baseline weekly-off resolution (`users.default_weekly_off_day ?? company default_weekly_off_day`), notice-period validation (`min_notice_days` in company timezone `Asia/Kolkata`), employment-period validation (`date_of_joining..date_of_exit`), and conflict checks.
   - Policy / baseline preview endpoint (`GET /weekoff/requests` includes caller's baseline weekly-off day, `minNoticeDays`, `weeklyOffsPerWeek`, and upcoming week metadata — or companion `GET /weekoff/context?week_start=YYYY-MM-DD` helper; see Section 5.2).
   - Swap lifecycle endpoints:
     - `POST /weekoff/requests` — Employee (any active role) submits swap request for a Mon–Sun week; creates `weekoff_requests` (`PENDING_HR`) + single-step `Approval` (`ApprovalEntityType.WEEKOFF → [HR]`) in the same DB transaction.
     - `GET /weekoff/requests` — Caller's own requests with `currentApprover`, `pendingLabel`, `ageingBand`, `pendingAgeHours`, `submittedAt`, `lastActionAt`, `approvalId`.
     - `GET /weekoff/approvals` — Pending `WEEKOFF` approvals actionable by the caller (`HR`, or `ADMIN` when requester is `HR`), reusing `ApprovalsService.listPending`.
     - `POST /weekoff/requests/:id/cancel` — Owner cancels while `PENDING_HR`; cancels the linked `Approval` in the same transaction.
     - `POST /weekoff/requests/:id/revoke` — `HR`/`ADMIN` revokes an `APPROVED` swap (mandatory `reason`); soft-deletes `weekoff_assignments` row, restores attendance classification on both dates, notifies employee, and writes audit logs (with locked-payroll safeguard).
   - Register `WeekoffApprovalHandler` with the **existing `@Global()` `ApprovalsService`** in `onModuleInit()` — **zero parallel approval logic or tables**.
2. **Existing Shared Approval Engine Reuse (`apps/api/src/approvals/`):**
   - `STEP_CONFIG[ApprovalEntityType.WEEKOFF]` is **already configured** as `[ApprovalStepRole.HR]` in `apps/api/src/approvals/approvals.service.ts` (line 59).
   - Automatically inherits: self-approval protection (`HR` requester routes to `ADMIN` pool; if zero eligible users → stays `PENDING` / `UNASSIGNED` with `NO_ELIGIBLE_USER`, Admin alerted, never auto-approved), atomic `SELECT ... FOR UPDATE` decision locking (`409` on double decision), ageing bands (`OQ-13` defaults 2d/5d), `GET /approvals/pending`, `GET /approvals/overview`, `GET /approvals/unassigned`, `GET /approvals/:id` history, and `POST /approvals/:id/reassign`.
3. **Attendance & Leave Integration:**
   - **Already wired read paths (verified in codebase):** `AttendanceNightlyService`, `AttendanceService`, and `LeaveService.getCalendarContextForUser` already read `weekoff_assignments` and approved `weekoff_requests.replaces_date`.
   - **Approval hook write path (new in Phase 4):** On final approval, upsert `weekoff_assignments(user_id, weekoff_date, source_request_id)` (`deletedAt: null`) and update `attendance` classification for **both** `weekoff_date` (`WEEKOFF`, keeping real punches + `workedOnNonWorkingDay = true` if punched) and `replaces_date` (remove synthetic `WEEKOFF` row or recompute punched row so baseline day becomes a working day).
   - **Revocation hook write path (new in Phase 4):** On revoke, soft-delete `weekoff_assignments` (`deletedAt = now()`) and restore both dates' attendance classification using strict calendar precedence (`HOLIDAY > WEEKOFF > LEAVE`), preserving locked-payroll runs via `payroll_adjustments`.
4. **Audit Actions (`packages/shared/src/constants/index.ts`) & Notifications:**
   - Add 5 `WEEKOFF_*` audit action constants (see Section 5.4); approval lifecycle events continue emitting `entity_type = 'APPROVAL'` via `ApprovalsService`.
   - Reuse existing `NotificationsService` (`NoopDevPushGateway`; **no Firebase dependencies**).
5. **OpenAPI & Generated Clients (`packages/shared`):**
   - Export updated `openapi/openapi.json`, regenerate TS (`schema.d.ts`) and Dart (`hrms_api_client` via `build_runner`).
6. **Web & Android UI (Section 11):**
   - **Web (`apps/web`):** Add `/weekoff` page (*My Swap Requests* + baseline off display + Mon–Sun week selector + replacement day picker + status chips `#6A4FB3` + `AgeingChip` + `ApprovalTimeline` + Cancel action; HR/Admin tab for *All Week-off Swaps* with Revoke dialog); add `Week-off` link in `AppShell`; surface `WEEKOFF` items seamlessly in existing `/approvals` (*My Queue* & *Overview*).
   - **Android (`apps/mobile`):** Add Week-off view inside the **Requests** tab alongside Attendance Corrections (segmented toggle: `Corrections | Week-off`, matching Section 11: *"Requests (Week-off + Reimbursement + Corrections)"*) with week selector showing baseline off day, replacement day picker, status list with `AgeingChip` and Cancel button, and read-only offline cache via `FlutterSecureStorage`; add `WEEKOFF` filter chip in `ApprovalsScreen`.

### Strictly Out of Scope for Phase 4 (Deferred to Phases 5–7 / Sections 15–16)
- Reimbursement claims, bills, mark-paid (`REIMBURSEMENT`) → **Phase 5**.
- Payroll calculation, lock, payout sheet, payslips → **Phase 6**.
- HR 12-tile dashboard & additional v1.1 detail reports → **Phase 7**.
- Comp-off accrual, extra pay for working on a week-off, multiple weekly offs per week (`> 1`), or custom approval chains → **Out of scope (Sections 7.1, 7.3, 15, 16)**.
- Modifying an already-approved swap in place → **Out of scope (Section 7.3: requires HR revoke + new request)**.
- New dependencies or live Firebase Cloud Messaging → **Not authorised** (no ADR needed in Phase 4).

---

## 2. Dependencies & Existing Foundation Reused

| Existing Asset | Status | How Phase 4 Reuses It |
| --- | --- | --- |
| `schema.prisma` (`WeekoffRequest`, `WeekoffAssignment`, `WeekoffPolicy`, `WeekoffStatus`) & `0001_init` partial unique index `weekoff_requests_active_user_week_uq` | Exists (Phase 0) | Reused directly — zero table redesign required. |
| `ApprovalsModule` / `ApprovalsService` (`apps/api/src/approvals/`) | Complete (Phase 3) | `ApprovalEntityType.WEEKOFF: [HR]` already configured; Phase 4 registers `WeekoffApprovalHandler` in `onModuleInit()`. |
| `AttendanceService` & `AttendanceNightlyService` (`apps/api/src/attendance/`) | Complete (Phase 2) | Already query `weekoffAssignment` and approved `weekoffRequest.replacesDate` for day classification and `workedOnNonWorkingDay`. |
| `LeaveService` & `leave-calc.util.ts` (`apps/api/src/leave/`) | Complete (Phase 3) | Already exclude swapped `weekoff_assignments` dates and treat swapped-out `replaces_date` as working days in leave day counting. |
| `SettingsService` (`DEFAULT_WEEKLY_OFF_DAY`, `WEEKLY_OFFS_PER_WEEK`, `MIN_NOTICE_DAYS`, `COMPANY_TIME_ZONE`, `FULL_DAY_MINUTES`, `HALF_DAY_MINUTES`) | Complete (Phase 1) | Single source of runtime config (`SUNDAY`, `1`, `1`, `Asia/Kolkata`, `480`, `240`). |
| `NotificationsService` (`NoopDevPushGateway`) & `AuditService` | Complete (Phase 1–3) | Used unchanged for all week-off notifications and audit rows. |
| `AgeingChip` & `ApprovalTimeline` (Web & Android) | Complete (Phase 3) | Reused directly across `/weekoff`, `/approvals`, `Requests` tab, and `ApprovalsScreen`. |

**New packages required:** **None** (zero ADRs required for Phase 4).

---

## 3. Unresolved Decisions & Open Questions Check

| Item | Status / Default Applied in Phase 4 | Blocker? |
| --- | --- | --- |
| **OQ-07** (pending requests of deactivated user) | Left unchanged; HR/Admin may still decide. | No |
| **OQ-13** (ageing thresholds) | Defaults `2` days (`AGEING`, 48h) and `5` days (`OVERDUE`, 120h). | No |
| **Pending leave conflict on `weekoff_date`** | Section 7.3 mandates blocking **approved** leave on `weekoff_date`. As a safe default, Phase 4 also blocks **pending** (`PENDING_MANAGER`/`PENDING_HR`) leave covering `weekoff_date` to avoid contradictory overlapping approvals (can be relaxed if owner prefers). | No (documented default) |
| **HR requester `WeekoffStatus` label** | Per Section 8.1, `WeekoffStatus` enum stays `PENDING_HR` (no schema enum change), while `ApprovalsService` routes the step to `ADMIN` pool and displays `pendingLabel = "Pending with Admin"`. | No (follows Section 8.1) |
| **Settings vs `weekoff_policy` table** | Read `default_weekly_off_day`, `weekly_offs_per_week`, `min_notice_days` from `SettingsService` (consistent with Phases 2–3); `weekoff_policy` seed stays aligned as fallback metadata. | No |
| **OQ-11** & **OQ-18** | Remain `OPEN` prior to production release (not Phase 4 blockers). | Production only |

---

## 4. Database Changes & Forward-Only Migration Strategy

All three tables (`weekoff_requests`, `weekoff_assignments`, `weekoff_policy`), `WeekoffStatus`, and the partial unique constraint `weekoff_requests_active_user_week_uq` (`UNIQUE (user_id, week_start_date) WHERE status IN ('PENDING_HR', 'APPROVED') AND deleted_at IS NULL`) **already exist in `0001_init`**.

Phase 4 adds **one small, additive, forward-only migration** (`0005_phase4_weekoff_indexes`):
1. `CREATE INDEX "weekoff_requests_status_week_start_idx" ON "weekoff_requests"("status", "week_start_date");` — fast HR list, pending queue, and date-range lookup.
2. `CREATE INDEX "weekoff_assignments_user_deleted_date_idx" ON "weekoff_assignments"("user_id", "date") WHERE "deleted_at" IS NULL;` — fast active-swap lookup for attendance, nightly job, and leave day counting.
3. **Never edit** `0001_init`, `0002_phase1_auth_and_files`, `0003_phase2_attendance_indexes`, or `0004_phase3_leave_and_approval_guards`.
4. **Re-apply / upsert safeguard:** Because `weekoff_assignments` has `UNIQUE(user_id, date)` **without** a `deleted_at IS NULL` filter, approving a swap for a date that was previously revoked **must** use `upsert` (`update: { deletedAt: null, sourceRequestId }`), never a bare `create`, to avoid `P2002`.
5. Verified on both (a) existing `hrms_dev` (preserving all Phase 0–3 data) and (b) a clean ephemeral database (`0001 → 0002 → 0003 → 0004 → 0005`).

---

## 5. Backend Architecture, Workflows & API Contracts (`/api/v1`)

All constructors use explicit `@Inject(...)` and all Swagger decorators use explicit `type:` / `@ApiBody(...)` / `@ApiParam(...)` for `tsx` compatibility.

### 5.1 Pure Rules (`apps/api/src/weekoff/weekoff.util.ts`)
- **Mon–Sun week calculation:**
  - `getMondayWeekStart(dateStr)`: converts UTC `YYYY-MM-DD` to Monday of its ISO Mon–Sun week (`getUTCDay()`: Sunday `0` → subtract `6`, Mon–Sat `d` → subtract `d - 1`).
  - `getBaselineOffDateInWeek(weekStartStr, baselineDay)`: returns the exact `YYYY-MM-DD` matching `baselineDay` within `[weekStartStr, weekStartStr + 6]`.
  - `isDateInWeek(dateStr, weekStartStr)`: checks `weekStartStr <= dateStr <= weekStartStr + 6`.
- **Eligibility & Validation Rules on `POST /weekoff/requests`:**
  1. `weekoff_date` is valid `YYYY-MM-DD`; compute `weekStartDate = getMondayWeekStart(weekoff_date)` and `replacesDate = getBaselineOffDateInWeek(weekStartDate, baselineDay)`.
  2. **Notice period:** `weekoff_date >= addDays(todayStr, minNoticeDays)` (in `company_time_zone`, default `min_notice_days = 1`; e.g., today = 22 Dec, notice 1 → earliest allowed `weekoff_date` is 23 Dec).
  3. **Same day guard:** `weekoff_date !== replacesDate` (`400 VALIDATION_ERROR`: cannot swap baseline day with itself).
  4. **Employment period:** both `weekoff_date` and `replacesDate` satisfy `isWithinEmploymentPeriod` (`422 NOT_EMPLOYED_ON_DATE`).
  5. **Holiday conflict:** reject (`422 VALIDATION_ERROR`) if `weekoff_date` is an active holiday (global `location_id = null` or user's `primary_location_id`).
  6. **Leave conflict:** reject (`409 CONFLICT`) if user has an `APPROVED` leave (or pending `PENDING_MANAGER`/`PENDING_HR` leave per Section 3 default) overlapping `weekoff_date` (`fromDate <= weekoff_date <= toDate`).
  7. **One active request per week:** check inside transaction (and catch DB `P2002` from `weekoff_requests_active_user_week_uq` for concurrency safety!) → `409 CONFLICT`.
  8. **Optional caller-supplied `week_start_date` / `replaces_date`:** always recomputed server-side from `weekoff_date` and baseline off day (client never dictates `replaces_date`).
- **Concurrency Safety:**
  - `POST /weekoff/requests` relies on `weekoff_requests_active_user_week_uq` so two simultaneous submissions for the same week result in exactly one `201` and one `409 CONFLICT`.
  - `cancel` and `revoke` lock `weekoff_requests` with `SELECT ... FOR UPDATE`.
  - Approval decision locking is handled centrally by `ApprovalsService.decide` (`SELECT ... FOR UPDATE` on `approvals`).

### 5.2 Complete Phase 4 Endpoint Table

| Endpoint | Roles | Key Rules |
| --- | --- | --- |
| `GET /weekoff/requests` | Any active (`?scope=all` for `HR`/`ADMIN`) | Default returns caller's own requests with `baselineDay`, `minNoticeDays`, `weekStartDate`, `weekoffDate`, `replacesDate`, `status`, `approvalId`, `pendingLabel`, `currentApprover`, `ageing`. `HR`/`ADMIN` can pass `?scope=all` (and optional `status`, `from`, `to`, `user_id`) for HR management view. |
| `GET /weekoff/context` | Any active | Query `?week_start=YYYY-MM-DD` (defaults to current Mon–Sun week). Returns `baselineDay`, `minNoticeDays`, `weeklyOffsPerWeek`, `weekStartDate`, `weekEndDate`, `replacesDate`, `earliestEligibleDate`, `existingActiveRequest`, and per-day flags (`isHoliday`, `isLeave`, `isBaselineOff`, `eligible`). Powers the Web/Android week selector cleanly. |
| `POST /weekoff/requests` | Any active | Validates all rules in Section 5.1; creates `weekoff_requests` (`PENDING_HR`) + single-step `Approval` (`WEEKOFF → HR`, or `ADMIN` if requester is `HR`) in same transaction; writes `WEEKOFF_REQUEST_CREATED` + `APPROVAL_SUBMITTED`. |
| `GET /weekoff/approvals` | `HR`, `ADMIN` | Returns pending `WEEKOFF` approvals actionable by caller (reuses `ApprovalsService.listPending`, filtered to `entityType === WEEKOFF`). |
| `POST /weekoff/requests/:id/cancel` | Owner | While `PENDING_HR` only (`409` otherwise); locks row, sets `CANCELLED`, calls `approvalsService.cancelApproval`, writes `WEEKOFF_REQUEST_CANCELLED`. |
| `POST /weekoff/requests/:id/revoke` | `HR`, `ADMIN` | Only on `APPROVED` swap (`409` otherwise); mandatory `reason`; soft-deletes `weekoff_assignments`, restores attendance for both dates (locked-payroll `payroll_adjustments` safeguard), notifies requester, writes `WEEKOFF_REQUEST_REVOKED`. |

*(Approval decisions use existing `POST /approvals/:id/approve`, `POST /approvals/:id/reject`, `POST /approvals/:id/reassign`, `GET /approvals/pending`, `GET /approvals/overview`, `GET /approvals/unassigned`, and `GET /approvals/:id` unchanged.)*

### 5.3 Attendance Integration & Revocation Semantics

**Codebase evidence governing `AttendanceSource` (no new enum value needed):**
- `apps/api/prisma/schema.prisma` (lines 45–49) defines `AttendanceSource` as `APP | WEB | ADMIN_CORRECTION` only.
- `apps/api/src/attendance/attendance-nightly.service.ts`:
  - Line 188 skips **only** rows where `existing.source === AttendanceSource.ADMIN_CORRECTION`.
  - Lines 193–218 create synthetic calendar-only rows (`HOLIDAY`/`WEEKOFF`/`LEAVE`/`ABSENT`) with **`source: AttendanceSource.APP`**, `workedMinutes: 0`, `missedCheckOut: false`, `workedOnNonWorkingDay: false`.
  - Lines 221–256 finalize punched non-`ADMIN_CORRECTION` rows: missed check-out sets `missedCheckOut: true` (keeping `existing.status` when `workedOnNonWorkingDay === true`); completed punch pairs recompute `workedMinutes` and keep `existing.status` when `workedOnNonWorkingDay === true`.
- `apps/api/src/attendance/attendance.service.ts`:
  - Lines 475–516 (`checkIn`) re-evaluates `resolveCalendarDayClassification(...)` live (`HOLIDAY > WEEKOFF > LEAVE`), allows punching over an unpunched row (`existing.checkInAt === null`), updates `status` + `workedOnNonWorkingDay = Boolean(nonWorkingStatus)`, and sets `source = v.source` (`APP` or `WEB`).
  - Lines 589–615 (`checkOut`) recomputes `workedMinutes` and preserves `existing.status` when `workedOnNonWorkingDay === true`.

**Unified lifecycle rule:** Synthetic week-off attendance rows **must use `source: AttendanceSource.APP`** (never `ADMIN_CORRECTION`). `ADMIN_CORRECTION` is reserved strictly for explicit HR/Admin corrections and must **never** be overwritten automatically by week-off approval or revocation.

- **On `WeekoffApprovalHandler.onApprove(tx, requestId, approverId, meta)`:**
  1. Update `weekoff_requests.status = APPROVED`.
  2. Upsert `weekoff_assignments` on `(user_id, weekoff_date)` with `sourceRequestId = requestId, deletedAt = null`.
  3. **Reclassify `weekoff_date`** (evaluate `calendarStatus = resolveCalendarDayClassification(...)` enforcing `HOLIDAY > WEEKOFF > LEAVE`):
     - **No existing row:** create `status = calendarStatus ?? AttendanceStatus.WEEKOFF`, `workedMinutes = 0`, `missedCheckOut = false`, `workedOnNonWorkingDay = false`, **`source = AttendanceSource.APP`**.
     - **Existing `ADMIN_CORRECTION` row:** leave untouched (do not clobber manual HR/Admin override; record note in audit `after`).
     - **Existing unpunched non-`ADMIN_CORRECTION` row (`checkInAt === null`):** update `status = calendarStatus ?? AttendanceStatus.WEEKOFF`, `missedCheckOut = false`, `workedOnNonWorkingDay = false` (keeping `source = AttendanceSource.APP`).
     - **Existing punched non-`ADMIN_CORRECTION` row (`checkInAt !== null`):** preserve `checkInAt`, `checkOutAt`, `workedMinutes`, and `source`; set `status = calendarStatus ?? AttendanceStatus.WEEKOFF`, `workedOnNonWorkingDay = true`.
  4. **Reclassify `replaces_date`** (evaluate `calendarStatus = resolveCalendarDayClassification(...)` after the swap is active, where `replaces_date` is no longer a baseline week-off):
     - **No existing row:** do nothing (date is now a working day; nightly job / punch handles it normally).
     - **Existing `ADMIN_CORRECTION` row:** leave untouched (record note in audit `after`).
     - **Existing unpunched non-`ADMIN_CORRECTION` row (`checkInAt === null`, `status === WEEKOFF`):**
       - If `calendarStatus !== null` (`HOLIDAY` or full-day `LEAVE`): update `status = calendarStatus`, `missedCheckOut = false`.
       - Else if `replaces_date >= todayStr`: delete the synthetic row so the day returns to an unfinalized working day.
       - Else (`replaces_date < todayStr`): update `status = AttendanceStatus.ABSENT`.
     - **Existing punched non-`ADMIN_CORRECTION` row (`checkInAt !== null`):** preserve `checkInAt`, `checkOutAt`, `workedMinutes`, and `source`; if `calendarStatus !== null`, set `status = calendarStatus`, `workedOnNonWorkingDay = true`; else set `workedOnNonWorkingDay = false` and recompute `status` via `classifyWorkedMinutes(...)` (or `HALF_DAY` if `checkInAt && !checkOutAt`).
  5. **Subsequent lifecycle (no changes required to `AttendanceService` or `AttendanceNightlyService`):**
     - **Nightly job before any punch:** because `source = AttendanceSource.APP` and `checkInAt === null`, `AttendanceNightlyService.processDate` does not skip the row and leaves `status = WEEKOFF` unchanged (idempotent).
     - **Subsequent employee punch (`checkIn`/`checkOut`):** `AttendanceService.checkIn` updates the unpunched row with real punch timestamps, GPS metadata, `status = nonWorkingStatus` (live `HOLIDAY > WEEKOFF > LEAVE` precedence), `workedOnNonWorkingDay = true`, and `source = APP | WEB`. `checkOut` computes real `workedMinutes` while preserving `status`.
     - **Nightly job after a punch:** because `source` is `APP | WEB` (never `ADMIN_CORRECTION`), `AttendanceNightlyService.processDate` properly finalizes `workedMinutes` or sets `missedCheckOut = true` while preserving `status = WEEKOFF`.
  6. **Locked/published payroll safeguard:** if either `weekoff_date` or `replaces_date` falls in a `LOCKED`/`PUBLISHED` `payroll_run`, do **not** mutate payroll; create a `payroll_adjustments` marker row (matching Phase 2/3 safeguard).
  7. **Audit:** write `WEEKOFF_REQUEST_APPROVED` (recording whether any `ADMIN_CORRECTION` row was skipped and whether a `payroll_adjustments` marker was created).
  8. **Known edge case documented (no Phase 2 behaviour change):** if HR adds a new `HOLIDAY` on a future `weekoff_date` *after* the swap was approved, `AttendanceNightlyService` line 193 will not rewrite the pre-created unpunched `APP` row if nobody punches (because it only creates calendar rows when `!existing`). However, if the employee punches on that day, `AttendanceService.checkIn` re-evaluates `resolveCalendarDayClassification` live and sets `HOLIDAY > WEEKOFF`.
- **On `WeekoffApprovalHandler.onReject(tx, requestId, _approverId, comment, meta)`:**
  - Set `weekoff_requests.status = REJECTED`; write `WEEKOFF_REQUEST_REJECTED` audit log (`ApprovalsService` already notifies requester with comment).
- **On `WeekoffApprovalHandler.getSummaries(entityIds)`:**
  - Explicit safe select returning `{ weekStartDate, weekoffDate, replacesDate, status }` — **never** exposes `reason`.
- **On `revoke(requestId, reason, meta)`:**
  - Soft-delete `weekoff_assignments` row (`deletedAt = now()`) for `weekoff_date`, then re-evaluate `resolveCalendarDayClassification(...)` for **both** dates with strict `HOLIDAY > WEEKOFF > LEAVE` precedence:
    - **`weekoff_date`:**
      - `ADMIN_CORRECTION` row → leave untouched (note in audit `after`).
      - Unpunched non-`ADMIN_CORRECTION` row (`checkInAt === null`) → if `calendarStatus !== null` update to `calendarStatus`; else if `weekoff_date >= todayStr` delete the synthetic row; else update to `ABSENT`.
      - Punched non-`ADMIN_CORRECTION` row (`checkInAt !== null`) → preserve punches, `workedMinutes`, and `source`; if `calendarStatus !== null` set `status = calendarStatus`, `workedOnNonWorkingDay = true`; else set `workedOnNonWorkingDay = false` and recompute `status` via `classifyWorkedMinutes(...)` (or `HALF_DAY` if missed check-out).
    - **`replaces_date`:**
      - `ADMIN_CORRECTION` row → leave untouched (note in audit `after`).
      - No existing row → create `status = calendarStatus ?? AttendanceStatus.WEEKOFF`, `workedMinutes = 0`, `missedCheckOut = false`, `workedOnNonWorkingDay = false`, **`source = AttendanceSource.APP`**.
      - Unpunched non-`ADMIN_CORRECTION` row (`checkInAt === null`) → update `status = calendarStatus ?? AttendanceStatus.WEEKOFF`, `missedCheckOut = false`, `workedOnNonWorkingDay = false`.
      - Punched non-`ADMIN_CORRECTION` row (`checkInAt !== null`) → preserve punches, `workedMinutes`, and `source`; set `status = calendarStatus ?? AttendanceStatus.WEEKOFF`, `workedOnNonWorkingDay = true`.
    - Apply locked/published payroll safeguard (`payroll_adjustments` marker row) if either date falls in a `LOCKED`/`PUBLISHED` run.
  - Note: Revoke does **not** mutate the historical `approvals` record (which remains `APPROVED` as the decision audit record); `WEEKOFF_REQUEST_REVOKED` is logged with mandatory `reason` (and any skipped `ADMIN_CORRECTION` / locked-payroll notes).

### 5.4 New Audit Actions (`packages/shared/src/constants/index.ts`)
- `WEEKOFF_REQUEST_CREATED`
- `WEEKOFF_REQUEST_CANCELLED`
- `WEEKOFF_REQUEST_REVOKED`
- `WEEKOFF_REQUEST_APPROVED`
- `WEEKOFF_REQUEST_REJECTED`

### 5.5 Security, RBAC & IDOR Requirements
- Global `JwtAuthGuard` + explicit `@Roles(...)` on HR/Admin endpoints (`/weekoff/approvals`, `/weekoff/requests/:id/revoke`, `?scope=all`).
- Ownership checks on `POST /weekoff/requests/:id/cancel` (other users receive `403 FORBIDDEN`; unknown IDs receive `404 NOT_FOUND`).
- **Self-approval impossible:** HR requester's `WEEKOFF` approval automatically routes to `ADMIN`; HR receives `403` attempting to approve/reject their own request.
- **Privacy on overview/history:** `GET /approvals/overview` and `GET /approvals/:id` show `{ weekStartDate, weekoffDate, replacesDate, status }` only — never `reason`.
- Manager & Employee calling `GET /weekoff/approvals`, `POST /weekoff/requests/:id/revoke`, or `GET /weekoff/requests?scope=all` receive `403 FORBIDDEN`.
- Server-authoritative `replaces_date`, `week_start_date`, notice date (company TZ `Asia/Kolkata`), and baseline off day — client clock and client-sent `replaces_date` are ignored.

---

## 6. Web & Android UI Requirements (Section 11)

Follows exact design tokens (`#1F4EA3`, `#163A7A`, `#16A394`, `#2E7D32`, `#ED8B00`, `#C62828`, `#F6F8FB`, `#FFFFFF`, `#1B2430`, `#5E6B7A`, `#E1E6EE`, **Week-off purple `#6A4FB3`**), light theme, `DD MMM YYYY`, 12-hour AM/PM, ≥48 dp touch targets, loading skeletons, empty states, error-retry banners, and inline validation.

- **Web (`apps/web`):**
  - New page `/weekoff` (`apps/web/src/app/weekoff/page.tsx`):
    - **My Week-off Swaps** tab: baseline off day summary card (purple `#6A4FB3` chip), Mon–Sun week selector (calling `GET /weekoff/context`), 7-day calendar strip highlighting baseline off, holidays, leaves, and notice-eligible dates, reason input + submit button, requests list with `StatusChip` (`WEEKOFF` = `#6A4FB3`), `AgeingChip`, `pendingLabel`, History drawer (`GET /approvals/:id`), and Cancel action (confirm dialog).
    - **All Swaps** tab (HR/Admin only): filter by status/date, shows requester, week, swapped dates, status, and **Revoke** action (confirm dialog + mandatory reason).
  - Add `Week-off` link in `AppShell` (`EMPLOYEE`, `MANAGER`, `HR`, `ADMIN`).
  - Existing `/approvals` page: automatically shows `WEEKOFF` requests in *My Queue* and *Overview* (add readable summary formatter for `entityType === 'WEEKOFF'`: `Swap <replacesDate> → <weekoffDate>`).
- **Android (`apps/mobile`):**
  - Update **Requests** tab (`apps/mobile/lib/features/corrections/corrections_screen.dart` or wrapper widget): segmented toggle **`Corrections | Week-off`** so the 5/6-tab bottom nav stays strictly per Section 11.
  - New `apps/mobile/lib/features/weekoff/weekoff_screen.dart`: week selector showing baseline off day (`#6A4FB3` badge), replacement-day picker with disabled ineligible days (holiday/leave/notice/baseline), reason field + submit button, requests list with `StatusChip`, `AgeingChip`, `pendingLabel`, Cancel action, and read-only offline cache via `FlutterSecureStorage`.
  - Update `ApprovalsScreen` (`apps/mobile/lib/features/approvals/approvals_screen.dart`): add `'WEEKOFF'` filter chip alongside `'LEAVE'` and `'ATTENDANCE_CORRECTION'`, displaying swap dates clearly.

---

## 7. Notifications & Audit Events

- **In-app notifications (reusing `NotificationsService` / `NoopDevPushGateway`):**
  - Submitted → active `HR` (or `ADMIN` if requester is `HR`) notified by `ApprovalsService`.
  - Approved / Rejected → requester notified by `ApprovalsService` (comment included on reject).
  - Reassigned → new assignee notified by `ApprovalsService`.
  - Revoked → requester notified by `WeekoffService.revoke` with revoked dates and reason.
- **Audit logs:**
  - `WEEKOFF_REQUEST_CREATED`, `WEEKOFF_REQUEST_CANCELLED`, `WEEKOFF_REQUEST_APPROVED`, `WEEKOFF_REQUEST_REJECTED`, `WEEKOFF_REQUEST_REVOKED` (`entityType = 'weekoff_request'`).
  - `APPROVAL_SUBMITTED`, `APPROVAL_STEP_APPROVED`, `APPROVAL_STEP_REJECTED`, `APPROVAL_REASSIGNED`, `APPROVAL_CANCELLED` (`entityType = 'APPROVAL'`) via `ApprovalsService`.

---

## 8. Unit, Integration, E2E & Regression Acceptance Criteria

### Phase 4 Acceptance Criteria (Roadmap Section 12 — Word-for-Word Baseline)
Phase 4 is complete **only** when every criterion below passes with recorded evidence in `docs/PROGRESS.md`:
1. **One active request per week & notice enforced:** Duplicate/concurrent requests for the same Mon–Sun week return `409 CONFLICT` (DB partial unique index `weekoff_requests_active_user_week_uq`); `weekoff_date < today + min_notice_days` returns `422 VALIDATION_ERROR`.
2. **Invalid swaps rejected:** Selecting a holiday (`422`), a date with approved (or pending) leave (`409`), the baseline day itself (`400`), or a date outside employment period (`422 NOT_EMPLOYED_ON_DATE`) rejects and writes no row.
3. **Approved swap updates attendance & assignment (`source = APP`, never `ADMIN_CORRECTION`):** After HR approval, `weekoff_assignments` has the active row, unpunched synthetic `weekoff_date` row has `status = WEEKOFF` and `source = AttendanceSource.APP`, punched rows preserve genuine `checkInAt`/`checkOutAt`/`workedMinutes` (with `workedOnNonWorkingDay = true` on `weekoff_date` and recomputed working status on `replaces_date`), `replaces_date` is no longer `WEEKOFF`, and pre-existing `ADMIN_CORRECTION` rows are left untouched.
4. **Synthetic row lifecycle — future approved swap → nightly processing → subsequent punch:**
   - Approving a future swap creates `weekoff_date` with `status = WEEKOFF`, `source = APP` (`skippedAdminCorrection` stays `0` when `AttendanceNightlyService.processDate` runs).
   - Running `processDate(weekoff_date)` with no punch preserves `status = WEEKOFF` idempotently.
   - A subsequent employee `checkIn`/`checkOut` on `weekoff_date` updates the row with real punches, `workedMinutes`, `status = WEEKOFF` (or `HOLIDAY` if a holiday was added later, preserving `HOLIDAY > WEEKOFF > LEAVE`), `workedOnNonWorkingDay = true`, and `source = APP|WEB`.
   - Running `processDate(weekoff_date)` after that punch **does not skip** the row: it computes/finalizes `workedMinutes` or sets `missedCheckOut = true` while preserving `status = WEEKOFF`.
5. **Leave day counting excludes swapped week-off & includes swapped-out baseline day:** A leave request spanning both `weekoff_date` and `replaces_date` excludes `weekoff_date` and **counts** `replaces_date` as a working day.
6. **Cancel & revoke lifecycle:** Owner can cancel while `PENDING_HR` (`403` for other users, `409` once decided); HR/Admin can revoke `APPROVED` swap (mandatory reason, soft-deletes `weekoff_assignments`, restores `replaces_date` to `WEEKOFF` [unless `HOLIDAY` takes precedence], deletes/restores `weekoff_date` per date & punch state, respects `ADMIN_CORRECTION` rows, creates `payroll_adjustments` marker if either date falls in a `LOCKED`/`PUBLISHED` payroll run); re-applying the same date after revoke succeeds cleanly via `upsert`.
7. **Self-approval & RBAC negative tests:** Manager and Employee get `403` on `GET /weekoff/approvals`, `POST /weekoff/requests/:id/revoke`, and `GET /weekoff/requests?scope=all`. An HR user's own week-off swap routes to `ADMIN` pool (`pendingLabel = "Pending with Admin"`), and HR gets `403` attempting to approve it.
8. **[v2.0] Shared engine overview, ageing & history:** Pending week-off requests appear in `GET /approvals/overview` (HR/Admin) with `ageingBand`, `pendingAgeHours`, and `currentApprover = { kind: 'ROLE_POOL', role: 'HR', label: 'Pending with HR' }`; `GET /approvals/:id` shows full audit-derived history and **never** exposes `reason`.
9. **Regression & full-stack verification:**
   - Unit tests (`apps/api/test/unit/phase4-weekoff.spec.ts`): Monday week start (incl. Sunday edge case), baseline off day calculation, notice-period boundary, same-week check, employment bounds.
   - E2E tests (`apps/api/test/integration/phase4.e2e-spec.ts` on real Docker Postgres + Redis): all criteria 1–8 including **concurrent** duplicate-week race (`[201, 409]`), **future swap → nightly `processDate` → subsequent punch → nightly finalization / missed check-out**, **holiday > week-off > leave precedence**, **locked-payroll `payroll_adjustments` marker**, and **revocation with both unpunched and punched rows + `ADMIN_CORRECTION` preservation**.
   - Full regression: `phase0`, `phase1`, `phase2`, `phase3`, and `phase4` E2E suites all green.
   - Migration `0005` verified on both clean ephemeral DB (`0001 → 0002 → 0003 → 0004 → 0005`) and `hrms_dev`.
   - OpenAPI + TS/Dart clients regenerated (`build_runner`), `pnpm lint`, `pnpm test`, `pnpm --filter @hrms/web test`, `pnpm build`, `flutter analyze`, `flutter test` (incl. `WeekoffScreen` widget test), `flutter build apk --debug`, Docker Compose rebuild (`api` + `web`), and live HTTP checks all green.

---

## 9. Sequential Implementation Steps (Post-Approval)

1. **Step 1 — Shared Constants & Migration `0005`:** Add 5 `WEEKOFF_*` `AUDIT_ACTIONS` to `packages/shared`; create & verify forward-only `0005_phase4_weekoff_indexes` on clean DB and `hrms_dev`.
2. **Step 2 — Week-off Backend (`apps/api/src/weekoff/`):** Implement `weekoff.util.ts`, DTOs, `WeekoffService` (incl. `context`, `create`, `list`, `listApprovals`, `cancel`, `revoke` with locked-payroll safeguard & `upsert` re-apply safety), `WeekoffController`, `WeekoffModule` registering `WeekoffApprovalHandler` with `ApprovalsService`; wire into `AppModule`.
3. **Step 3 — OpenAPI & Client Regeneration:** Export `openapi.json`, regenerate TS (`schema.d.ts`) and Dart (`hrms_api_client`, `build_runner`).
4. **Step 4 — Web UI (`apps/web`):** Add `/weekoff` page, `AppShell` nav link, and `WEEKOFF` summary label in `/approvals`.
5. **Step 5 — Android UI (`apps/mobile`):** Add `WeekoffScreen` (with offline cache), segmented `Corrections | Week-off` toggle inside `Requests` tab, and `WEEKOFF` filter chip in `ApprovalsScreen`.
6. **Step 6 — Full Verification & Evidence:** Run unit, concurrency, negative RBAC/IDOR, leave-integration, Phase 0–4 E2E regression, clean + existing DB migration, builds, Flutter analyze/test/APK, Docker rebuild, and live smoke checks; record evidence in `docs/PROGRESS.md`.
