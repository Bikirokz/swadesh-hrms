# Phase 3 Implementation Plan — Approval Engine, Leave Management and Attendance Corrections

**Status:** APPROVED — Project Owner Approval, 2026-12-22 (Executing Steps 1–10; `PushGateway` uses `NoopDevPushGateway`, no Firebase deps)  
**Target Phase:** Phase 3 — Approval Engine, Leave Management and Attendance Corrections (Weeks 6–8)  
**Governing Specification:** `HRMS_MVP_Master_Roadmap_v2.0.md` (Sections 0, 2, 2.1, 3, 4, 5, 6.2, 7.1, 7.2, 7.6, 8, 8.1, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19)  
**Accepted ADRs Respected:** `ADR-0001-monorepo-tooling.md`, `ADR-0002-security-crypto.md`, `ADR-0003-infra-adapters.md`, `ADR-0004-phase1-http-upload-csv.md`, `ADR-0005-xlsx-export-library.md`  
**Phase 2 Baseline:** Complete & Verified (2026-12-22; `0001_init` + `0002_phase1_auth_and_files` + `0003_phase2_attendance_indexes` applied; `3/3` E2E suites `17/17` PASS; Docker stack healthy)

---

## 1. Objective & Strict Scope Boundary

Phase 3 builds the **single shared Approval Engine** (with ageing, history, overview, self-approval protection, reassignment, and Admin Unassigned queue), **Leave Management** (types, balances, accrual & carry-forward, cross-year allocation, Manager → HR approval, cancel/revoke, calendar, utilisation report), **Attendance Correction Requests** (employee requests through Manager → HR approval updating attendance safely, plus monthly regularisation summary), **Holiday Management** (HR/Admin CRUD), and **in-app + pluggable push notifications**, across API, OpenAPI TS/Dart clients, Web, and Android.

### Strictly In Scope (Roadmap Section 12 — Phase 3)
1. **Shared Approval Engine (`apps/api/src/approvals/`):**
   - One reusable engine for all MVP workflows (`LEAVE`: `MANAGER → HR`; `WEEKOFF`: `HR` [Phase 4]; `REIMBURSEMENT`: `MANAGER → ADMIN` [Phase 5]; `ATTENDANCE_CORRECTION`: `MANAGER → HR`).
   - Assignee resolution (`MANAGER` = requester's current `manager_id`, `SKIPPED` when no manager; `HR`/`ADMIN` = role pool), strict **no self-approval** rule (HR requester's `HR` step → `ADMIN`; Admin requester's `ADMIN` step → `HR`; no eligible approver → stays `PENDING`, `UNASSIGNED` with `reason = NO_ELIGIBLE_USER`, Admin alerted, **never auto-approved**).
   - Timing fields (`submitted_at = approvals.created_at`, `last_action_at`, `approval_steps.activated_at` never reset on reassign/re-point), `pending_age_hours`, `total_age_hours`, informational `ageing_band` (`NORMAL`, `AGEING`, `OVERDUE` from `settings`, `OQ-13`).
   - Current approver union: `USER`, `ROLE_POOL`, `UNASSIGNED` (`NO_ELIGIBLE_USER`, `APPROVER_DEACTIVATED`, `MANAGER_REMOVED`).
   - Endpoints: `GET /approvals/pending`, `GET /approvals/overview`, `GET /approvals/unassigned`, `GET /approvals/:id` (steps + `events[]` built from `audit_logs` where `entity_type = 'APPROVAL'` and `entity_id = approvals.id`), `POST /approvals/:id/approve`, `POST /approvals/:id/reject` (comment mandatory), `POST /approvals/:id/reassign` (Admin, reason mandatory).
   - Atomic transitions with `SELECT ... FOR UPDATE` row locks; deciding an already-decided step returns `409 CONFLICT`.
   - Upgrade existing Phase 1 `ApprovalReassignmentHook` (`apps/api/src/users/approval-reassignment.hook.ts`) to also update `approvals.last_action_at` and write `entity_type = 'APPROVAL'` audit rows (never resetting `activated_at`, and leaving deactivated requesters' own requests untouched per `OQ-07`).
2. **Leave Management (`apps/api/src/leave/`):**
   - `leave_types` read (`GET /leave/types`) and HR/Admin setup (`POST/PATCH/DELETE /leave-types`).
   - `leave_balances` read (`GET /leave/balance`), HR/Admin manual adjustment (`POST /leave-balances/adjust`, mandatory reason, audit-logged, row-locked).
   - Accrual & year-rollover job (BullMQ on existing Redis, plus deterministic service method for tests): `ANNUAL` (1 Jan credit, prorated in joining year using 15th-of-month rule rounded to nearest `0.5`), `MONTHLY` (1st-of-month credit using same 15th rule), carry-forward `min(unused, carry_forward_max)`.
   - `POST /leave/requests`: validates employment period (`date_of_joining`..`date_of_exit`), half-day allowed, attachment required if exceeding `requires_attachment_after_days` (reusing existing `POST /files` with `purpose = LEAVE_ATTACHMENT`), no overlap with pending/approved leave, day count excludes holidays & week-offs (baseline + approved swaps), splits cross-year ranges (`30 Dec–2 Jan`) into `leave_request_allocations`, row-locks `leave_balances` (`SELECT ... FOR UPDATE`), verifies `available = opening + accrued + adjusted - used - pending` per year for quota-limited types, increments `pending`, and creates `Approval` (`LEAVE`: `MANAGER → HR`) in the same transaction.
   - `GET /leave/requests` (mine, with current approver, pending label, age chip), `GET /leave/approvals`, `POST /leave/requests/:id/cancel` (owner while pending; releases full `pending`), `POST /leave/requests/:id/revoke` (HR only; approved leave that has **not started**; reverses `used`, restores attendance classification, mandatory reason, audit-logged).
   - `GET /leave/calendar` (HR/Admin all; Manager direct reports only; approved + flagged pending; **never** returns reasons or attachments; supports `?format=json|csv|xlsx`).
3. **Attendance Corrections (inside existing `apps/api/src/attendance/`):**
   - `POST /attendance/corrections` (employee submits request for a date within employment period; creates `attendance_corrections` + `Approval` `ATTENDANCE_CORRECTION`: `MANAGER → HR`).
   - `GET /attendance/corrections` (own for Employee; direct reports for Manager; all for HR/Admin).
   - Final HR `APPROVED` hook executes in the same DB transaction: updates/upserts `attendance`, recomputes `worked_minutes`/`status`, clears `missed_check_out`, sets `source = ADMIN_CORRECTION` (or creates a `payroll_adjustments` marker if the month's payroll run is `LOCKED`/`PUBLISHED`).
4. **Holiday Management (inside existing `apps/api/src/org/`):**
   - `GET /holidays` (authenticated, filterable by `year`, `location_id`), `POST /holidays`, `PATCH /holidays/:id`, `DELETE /holidays/:id` (HR/Admin only, audit-logged; global `location_id = null` or location-specific).
5. **Phase 3 Reports (inside existing `apps/api/src/reports/`, reusing `ReportExporterService`):**
   - `GET /reports/attendance/corrections-summary` (HR/Admin/Manager team; per month in range: submitted, approved, rejected, cancelled, still pending, plus direct HR/Admin corrections from `audit_logs` `action = 'ATTENDANCE_CORRECTED'`; JSON/CSV/XLSX).
   - `GET /reports/leave/utilisation?year=YYYY` (HR/Admin/Manager team; filters `department_id`, `user_id`, `leave_type_id`; `opening`, `accrued`, `adjusted`, `used`, `pending`, `available`, `utilisation_pct = used ÷ (opening + accrued + adjusted) × 100`, `0` when denominator is `0`; JSON/CSV/XLSX).
   - `GET /leave/calendar` export support (`json`/`csv`/`xlsx`).
6. **Notifications Foundation (`apps/api/src/notifications/`):**
   - Expose `GET /notifications` (own) and `POST /notifications/:id/read` (own, ownership check).
   - Trigger in-app notifications on approval submission, step advancement, decision, reassignment, unassigned escalation (Admin), leave revocation, and balance adjustment.
   - Define `PushGateway` adapter interface (`NoopDevPushGateway` default until Firebase credentials + ADR are approved — zero unapproved dependencies added).
7. **OpenAPI & Generated Clients (`packages/shared`):**
   - Export updated `openapi/openapi.json` and regenerate TS (`schema.d.ts`) and Dart (`hrms_api_client` via `build_runner`) clients.
8. **Web & Android UI (Section 11):**
   - Shared `AgeingChip` (`NORMAL` = muted, `AGEING` = `#ED8B00`, `OVERDUE` = `#C62828`; always with text, never colour alone) and `ApprovalTimeline` components on both Web and Android.
   - **Web (`apps/web`):** `/approvals` (tabs: *My Queue*, *Overview* [HR/Admin], *Unassigned* [Admin] with reassign modal & history drawer), `/leave` (balances, apply form with attachment upload, request list + timeline, team/org calendar), `/leave/manage` (HR/Admin leave types & balance adjustments), `/holidays` (HR/Admin CRUD), `/attendance/corrections` (submit/list), `/reports/leave` (utilisation + corrections summary tab linked with `/reports/attendance`).
   - **Android (`apps/mobile`):** *Leave* tab (balance cards, `'Apply leave'` flow, request list + `ApprovalTimeline` + `AgeingChip`, read-only offline cache via `FlutterSecureStorage`), *Requests* tab (Attendance Corrections list/request), *Approvals* tab (Manager/HR/Admin tabs per type, pending-count badge, `AgeingChip`, current approver label, Approve/Reject comment sheet, history view).

### Strictly Out of Scope for Phase 3 (Deferred to Phases 4–7 / Section 16–17)
- Week-off swap requests/approvals (`WEEKOFF` UI & service) → **Phase 4** (Approval Engine natively supports the `WEEKOFF` config row for Phase 4 reuse).
- Reimbursements claims/bills/mark-paid → **Phase 5** (Approval Engine natively supports the `REIMBURSEMENT` config row for Phase 5 reuse).
- Payroll calculation, lock, payout sheet, payslips → **Phase 6**.
- HR 12-tile dashboard & v1.1 detail reports (`/reports/leave`, `/reports/attendance`, `/reports/non-working-day-punches`) → **Phase 7**.
- Implicit/auto-approval, escalation timers, approval delegation rules, custom workflows, leave encashment, comp-off → **Out of scope (Sections 15–16)**.

---

## 2. Dependencies on Completed Phases 0–2

| Dependency | Status | How Phase 3 Reuses It |
| --- | --- | --- |
| `users` & `ApprovalReassignmentHook` (`apps/api/src/users/`) | Complete (Phase 1) | Manager reassignment (`PATCH /users/:id`) and deactivation/deletion (`POST /users/:id/deactivate`, `DELETE /users/:id`) already invoke the hook inside DB transactions. Phase 3 upgrades the hook in-place to also set `last_action_at` and write `entity_type = 'APPROVAL'` audit rows. |
| `files` (`POST /api/v1/files`) | Complete (Phase 1) | Reused directly for `LEAVE_ATTACHMENT` uploads (magic-byte check, 5 MB cap, SSE-S3 private bucket, signed URL ≤ 300s). |
| `audit` (`AuditService`) & `notifications` (`NotificationsService`) | Complete (Phase 1) | Reused for all Phase 3 audit logs (incl. `entity_type = 'APPROVAL'` history events) and in-app notifications. |
| `settings` (`SettingsService`) | Complete (Phase 1) | Reads `approval_ageing_warn_days` (2), `approval_ageing_overdue_days` (5), `company_time_zone` (`Asia/Kolkata`), `default_weekly_off_day` (`SUNDAY`), `full_day_minutes` (480), `half_day_minutes` (240), `report_max_range_days` (366), `report_export_max_rows` (50000). |
| `attendance` & `geofence.util.ts` | Complete (Phase 2) | Reused for employment-period checks, threshold classification, calendar precedence, and `ADMIN_CORRECTION` recompute + locked-payroll safeguard. |
| `reports` (`ReportExporterService`) | Complete (Phase 2) | Reused unchanged for CSV (UTF-8 BOM, formula neutralisation) and streaming XLSX (`exceljs` `WorkbookWriter`, 50k row cap) exports. |
| `bullmq` + `ioredis` | Installed (Phase 0 `ADR-0003`) | Reused for leave accrual & year-rollover scheduled job. |

---

## 3. Unresolved Open Questions & Genuine Blockers (Section 19)

| OQ ID | Question | Default Applied in Phase 3 | Genuine Blocker? | Impact / Governance Action |
| --- | --- | --- | --- | --- |
| **OQ-07** | What happens to pending requests of a deactivated employee? | Left unchanged; approvers may still decide. | **No** (default applied) | Existing Phase 1 deactivation hook already obeys this. |
| **OQ-13** | Approval ageing thresholds? | `2` days (`AGEING`, 48 h) and `5` days (`OVERDUE`, 120 h), plain elapsed calendar time from `settings`. | **No** (default applied) | Configurable without code change; unit-tested at 47 h / 48 h / 120 h. |
| **OQ-11** | Retention/purge of documents and exports? | Soft delete only; automated purge disabled. | **No for Phase 3** (**Production blocker**) | Remains `OPEN` in `docs/OPEN_QUESTIONS.md`. |
| **OQ-18** | Production office coordinates? | Dev/CI uses `DEV_ONLY_OFFICE`. | **No for Phase 3** (**Production blocker**) | Remains `OPEN` in `docs/OPEN_QUESTIONS.md`. |
| **FCM Provisioning (New note)** | Live Firebase Cloud Messaging requires `firebase-admin` (API), `firebase_messaging`/`firebase_core` (Android), and real Firebase credentials (`google-services.json`, service account JSON). | **Default for Phase 3:** abstract behind `PushGateway` adapter (`NoopDevPushGateway`) so all approval/leave workflows & in-app notifications work with **zero** unapproved dependencies. | **Decision gate for live push only** (not a blocker for Phase 3 API/UI/tests) | If live FCM is desired in Phase 3, Project Owner provides Firebase credentials and approves a small `ADR-0006` before installing `firebase-admin` / `firebase_messaging`. |

---

## 4. Database Changes & Forward-Only Migration Strategy

Every Phase 3 table already exists in `0001_init` (`approvals`, `approval_steps`, `leave_types`, `leave_balances`, `leave_requests`, `leave_request_allocations`, `attendance_corrections`, `holidays`).

Phase 3 adds **one small, additive, forward-only migration** (`0004_phase3_leave_and_approval_guards`):
1. `CREATE INDEX "approvals_entity_type_entity_id_idx" ON "approvals"("entity_type", "entity_id");` — fast entity-to-approval lookup for request details and history.
2. `CREATE INDEX "leave_requests_from_to_status_idx" ON "leave_requests"("from_date", "to_date", "status");` — fast `GET /leave/calendar` range queries and overlap checks.
3. `CREATE INDEX "attendance_corrections_status_created_idx" ON "attendance_corrections"("status", "created_at");` — fast `corrections-summary` aggregation.
4. `CREATE UNIQUE INDEX "holidays_date_scope_active_uq" ON "holidays"("date", COALESCE("location_id", '00000000-0000-0000-0000-000000000000'::uuid)) WHERE "deleted_at" IS NULL;` — prevents duplicate active holidays on the same date for the same scope (global or location).
5. `0001_init`, `0002_phase1_auth_and_files`, and `0003_phase2_attendance_indexes` are **never edited**.
6. Verified on both (a) a clean ephemeral database (`0001 → 0002 → 0003 → 0004`) and (b) existing `hrms_dev` preserving all Phase 0–2 data.

---

## 5. Backend Architecture, Workflows & API Contracts (`/api/v1`)

All constructors use explicit `@Inject(...)` and all Swagger decorators use explicit `type:` / `@ApiBody(...)` / `@ApiParam(...)` for `tsx` compatibility.

### 5.1 Approval Engine Rules & State Machine (`apps/api/src/approvals/`)
- **Step Configuration Map:**
  - `LEAVE`: `[MANAGER, HR]`
  - `WEEKOFF`: `[HR]`
  - `REIMBURSEMENT`: `[MANAGER, ADMIN]`
  - `ATTENDANCE_CORRECTION`: `[MANAGER, HR]`
- **Self-Approval & Resolution (`resolveStepAssignee`):**
  1. `MANAGER` step: look up requester's active `manager_id`. If null (or manager deleted/inactive) → mark step `SKIPPED` (`decided_at = now()`) and advance immediately to step 2 (setting step 2's `activated_at = now()`).
  2. `HR` / `ADMIN` step: check if requester holds that role. If requester is `HR` on an `HR` step → route to `ADMIN` role pool. If requester is `ADMIN` on an `ADMIN` step → route to `HR` role pool.
  3. If role pool has **zero** other eligible active users → leave step `PENDING` with `assignee_id = null`, expose `currentApprover = { kind: 'UNASSIGNED', reason: 'NO_ELIGIBLE_USER' }`, notify active Admins, **never auto-approve**.
- **Consecutive Decision Safety:** `approve`/`reject` run inside `prisma.$transaction` with `SELECT id, status, current_step FROM approvals WHERE id = $1 FOR UPDATE` and verify the step is `PENDING` (else `409 CONFLICT`). On approval, if a next step exists: advance `current_step`, set next step `activated_at = now()`, update `last_action_at = now()`, notify next approver. If final step: mark `approvals.status = APPROVED`, update entity status in **same transaction** via registered handler (`LeaveApprovalHandler`, `AttendanceCorrectionApprovalHandler`). On reject: require non-empty `comment` (`400 VALIDATION_ERROR`), mark step & approval `REJECTED`, invoke entity rejection handler (e.g., release leave `pending` balances).
- **Reassign (`POST /approvals/:id/reassign`, Admin only):** Mandatory `reason`, target user must be active and eligible (not requester!). Updates `assignee_id`, sets `approvals.last_action_at = now()`, does **NOT** change `activated_at`, writes `audit_logs` with `entity_type = 'APPROVAL'`, `entity_id = approval.id`, `before: { assigneeId }`, `after: { assigneeId, reason }`, and notifies new assignee.
- **Ageing Computation (pure utility `approvals/ageing.util.ts`):**
  - `pendingAgeHours = (now - currentStep.activatedAt) / 3_600_000`
  - `totalAgeHours = (now - approval.createdAt) / 3_600_000`
  - `band`: `< warnDays * 24` → `NORMAL`; `< overdueDays * 24` → `AGEING`; `>= overdueDays * 24` → `OVERDUE` (with defaults 2/5 days: `47h → NORMAL`, `48h → AGEING`, `120h → OVERDUE`).
- **History (`GET /approvals/:id`):** Authorized for requester, current/eligible approver, HR, Admin (`403` otherwise). Returns `steps[]`, `events[]` (queried from `audit_logs` where `entity_type = 'APPROVAL'` and `entity_id = approval.id`), and non-sensitive entity summary (**never** exposes leave reason, medical attachment, or bill image).
- **Overview (`GET /approvals/overview`):** HR/Admin only (`403` for Employee/Manager). Filterable by `entity_type`, `department_id`, `requester_id`, `approver_id`, `ageing_band`, `unassigned`. Never includes leave reasons or attachments.
- **Audit Action Keys:** Write all approval lifecycle events (`APPROVAL_SUBMITTED`, `APPROVAL_STEP_APPROVED`, `APPROVAL_STEP_REJECTED`, `APPROVAL_REASSIGNED`, `APPROVAL_REPOINTED`, `APPROVAL_CANCELLED`) with `entity_type = 'APPROVAL'` and `entity_id = approvals.id`.

### 5.2 Complete Phase 3 Endpoint Table

| Area | Endpoint | Roles | Key Rules |
| --- | --- | --- | --- |
| Approvals | `GET /approvals/pending` | Any active | Own actionable queue, oldest first, includes `submittedAt`, `lastActionAt`, `pendingAgeHours`, `totalAgeHours`, `ageingBand`, `currentApprover`. |
| Approvals | `GET /approvals/overview` | `HR`, `ADMIN` | All `PENDING` read-only with filters; never exposes leave reasons/attachments. |
| Approvals | `GET /approvals/unassigned` | `ADMIN` | Pending steps with no eligible user/assignee, incl. age & `reason` (`NO_ELIGIBLE_USER`, `APPROVER_DEACTIVATED`, `MANAGER_REMOVED`). |
| Approvals | `GET /approvals/:id` | Requester, eligible approver, `HR`, `ADMIN` | Full `steps[]` + audit-derived `events[]`; `403` otherwise. |
| Approvals | `POST /approvals/:id/approve` | Eligible approver | Row-locked; `409` if already decided; self-approval blocked (`403`). |
| Approvals | `POST /approvals/:id/reject` | Eligible approver | Same as approve + mandatory `comment`. |
| Approvals | `POST /approvals/:id/reassign` | `ADMIN` | Mandatory `reason`; preserves `activated_at`; updates `last_action_at`. |
| Leave Types | `GET /leave/types` | Any active | Active leave types. |
| Leave Types | `POST /leave-types`, `PATCH /leave-types/:id`, `DELETE /leave-types/:id` | `HR`, `ADMIN` | Quota, accrual frequency, paid, carry-forward max, half-day, attachment rule; audit-logged. |
| Leave Balances | `GET /leave/balance` | Any active (own); `HR`/`ADMIN` (`?user_id`) | Computes `available = opening + accrued + adjusted - used - pending`. |
| Leave Balances | `POST /leave-balances/adjust` | `HR`, `ADMIN` | Mandatory `reason`, row-locked, audit-logged. |
| Leave Requests | `POST /leave/requests` | Any active | Cross-year allocation split, overlap check, balance lock (`FOR UPDATE`), creates `LEAVE` approval. |
| Leave Requests | `GET /leave/requests` | Any active | Own requests with current approver, status label, age. |
| Leave Requests | `GET /leave/approvals` | `MANAGER`, `HR`, `ADMIN` | Pending leave approvals for caller. |
| Leave Requests | `POST /leave/requests/:id/cancel` | Owner | While `PENDING_*` only; releases `pending` in same transaction. |
| Leave Requests | `POST /leave/requests/:id/revoke` | `HR`, `ADMIN` | Approved leave not yet started only; mandatory `reason`; reverses `used` & restores attendance. |
| Leave Calendar | `GET /leave/calendar` | `HR`, `ADMIN` (all); `MANAGER` (direct reports) | Approved + flagged pending; **no reason/attachments**; `?format=json\|csv\|xlsx`. |
| Corrections | `POST /attendance/corrections` | Any active | Employment period check; creates `ATTENDANCE_CORRECTION` approval (`MANAGER → HR`). |
| Corrections | `GET /attendance/corrections` | Own / `MANAGER` (team) / `HR`, `ADMIN` (all) | Includes current approver, status label, age. |
| Holidays | `GET /holidays` | Any active | Filterable by `year`, `location_id`. |
| Holidays | `POST /holidays`, `PATCH /holidays/:id`, `DELETE /holidays/:id` | `HR`, `ADMIN` | Global or location-scoped; audit-logged; unique active date+scope. |
| Notifications | `GET /notifications`, `POST /notifications/:id/read` | Any active (own) | Ownership check prevents cross-user IDOR (`404`/`403`). |
| Reports | `GET /reports/attendance/corrections-summary` | `HR`, `ADMIN`, `MANAGER` (team) | Monthly submitted/approved/rejected/cancelled/pending + `ATTENDANCE_CORRECTED` audit count; JSON/CSV/XLSX. |
| Reports | `GET /reports/leave/utilisation?year=YYYY` | `HR`, `ADMIN`, `MANAGER` (team) | Opening/accrued/adjusted/used/pending/available/`utilisation_pct`; JSON/CSV/XLSX. |

### 5.3 Leave Accrual & Cross-Year Allocation Math (`apps/api/src/leave/leave-calc.util.ts`)
- **Day counting:** iterates company-local dates from `from_date` to `to_date` inclusive, skipping holidays (global or user's `primary_location_id`) and week-offs (baseline `default_weekly_off_day` / company default, adjusted by approved `weekoff_assignments` / `weekoff_requests`). Half-day = `0.5`. Rejects if net working days = `0`.
- **Cross-year split:** groups net working days by calendar year into `leave_request_allocations(request_id, year, days)`. Example: `30 Dec 2026`–`2 Jan 2027` splits into `2026` and `2027` allocations; **both** years' `leave_balances` are locked in sorted `(year, leaveTypeId)` order (deadlock prevention!) and verified independently.
- **Accrual proration:**
  - `ANNUAL`: credited on 1 Jan; joining year = `annualQuota * remainingMonths / 12` counting joining month iff `dayOfJoining <= 15`, rounded to nearest `0.5`.
  - `MONTHLY`: `annualQuota / 12` credited on 1st of month starting from joining month (same 15th rule).
  - Carry-forward rollover: `opening(nextYear) += min(max(0, unused), carryForwardMax)`.
- **Leave utilisation:** `utilisation_pct = denominator > 0 ? round2((used / denominator) * 100) : 0`, where `denominator = opening + accrued + adjusted`.

### 5.4 New Audit Actions (`packages/shared/src/constants/index.ts`)
`APPROVAL_SUBMITTED`, `APPROVAL_STEP_APPROVED`, `APPROVAL_STEP_REJECTED`, `APPROVAL_REASSIGNED`, `APPROVAL_REPOINTED`, `APPROVAL_CANCELLED`, `LEAVE_TYPE_CREATED`, `LEAVE_TYPE_UPDATED`, `LEAVE_TYPE_DELETED`, `LEAVE_BALANCE_ADJUSTED`, `LEAVE_REQUEST_CREATED`, `LEAVE_REQUEST_CANCELLED`, `LEAVE_REQUEST_REVOKED`, `ATTENDANCE_CORRECTION_SUBMITTED`, `ATTENDANCE_CORRECTION_APPROVED`, `ATTENDANCE_CORRECTION_REJECTED`, `HOLIDAY_CREATED`, `HOLIDAY_UPDATED`, `HOLIDAY_DELETED`.

### 5.5 Security, RBAC & IDOR Requirements
- Every route enforces global `JwtAuthGuard` + explicit `@Roles(...)` + ownership/reporting-line checks.
- **Zero data leaks on overview/history/calendar:** `GET /approvals/overview`, `GET /approvals/:id`, and `GET /leave/calendar` explicitly select safe columns — leave reasons, medical attachments, and bill images are **never** serialized.
- **Concurrency safety:** `SELECT ... FOR UPDATE` on `leave_balances` (ordered by year ascending) prevents double-spend under parallel submissions; `SELECT ... FOR UPDATE` on `approvals` prevents double-decision races (`409 CONFLICT`).
- **Self-approval impossible:** verified server-side on every `approve`/`reject` call even if caller is `ADMIN`.
- **CSV/XLSX exports** reuse `ReportExporterService` (UTF-8 BOM, formula neutralisation, plain strings, 50,000-row cap, `REPORT_EXPORTED` audit).

---

## 6. Web & Android UI Scope (Section 11)

Reuses existing Phase 1–2 design tokens (`#1F4EA3`, `#163A7A`, `#16A394`, `#2E7D32`, `#ED8B00`, `#C62828`, `#F6F8FB`, `#FFFFFF`, `#1B2430`, `#5E6B7A`, `#E1E6EE`, `#6A4FB3`), light theme, `DD MMM YYYY`, 12-hour AM/PM, ≥48 dp touch targets, loading skeletons, empty states, error-retry banners, and inline validation.

- **New shared components (Web & Android):**
  - `AgeingChip`: `NORMAL` (muted), `AGEING` (`#ED8B00`), `OVERDUE` (`#C62828`) — always renders text label, never colour alone.
  - `ApprovalTimeline`: step tracker (`Employee → Manager → HR/Admin`) showing current approver, age chip, timestamps, decisions, and comments.
- **Web (`apps/web`):**
  - `/approvals`: *My Queue*, *Overview* (HR/Admin, filters, ageing chips), *Unassigned* (Admin, reassign modal), and slide-over history drawer (`GET /approvals/:id`).
  - `/leave`: balance cards, apply-leave form (with `LEAVE_ATTACHMENT` upload), my requests with `ApprovalTimeline` + cancel action, and leave calendar view (HR/Admin all; Manager team).
  - `/leave/manage` (HR/Admin): leave types CRUD and balance adjustment form.
  - `/holidays` (HR/Admin): global/location holiday CRUD.
  - `/attendance/corrections`: employee correction submission & list.
  - `/reports/leave`: Leave Utilisation report + Monthly Regularisation Summary (CSV/XLSX downloads).
  - Sidebar links added in `AppShell`.
- **Android (`apps/mobile`):**
  - *Leave* tab: balance cards, `'Apply leave'` screen/sheet, request list with `ApprovalTimeline` + `AgeingChip`, cancel button, read-only offline cache via `FlutterSecureStorage`.
  - *Requests* tab: Attendance Corrections list & request form (linked from day detail sheet in *Attendance* tab too!).
  - *Approvals* tab (Manager/HR/Admin, pending-count badge): tabs per entity type, cards showing requester, dates, days, `AgeingChip`, current approver, Approve/Reject comment bottom sheet, and history modal.

---

## 7. Test Coverage & Verification Strategy (Section 18.1 & 18.4)

1. **Unit Tests (`apps/api/test/unit/phase3-approvals-leave.spec.ts`):**
   - `ageing.util.ts`: `47h → NORMAL`, `48h → AGEING`, `120h → OVERDUE`.
   - `leave-calc.util.ts`: day counting excluding holidays/week-offs (incl. swapped week-offs), cross-year split (`30 Dec–2 Jan`), `ANNUAL` & `MONTHLY` proration (15th-of-month rule, rounded to `0.5`), carry-forward cap, `available` formula, `utilisation_pct` (incl. 0 denominator).
2. **Integration & E2E Tests (`apps/api/test/integration/phase3.e2e-spec.ts` on real Docker Postgres + Redis):**
   - Approval engine: `MANAGER → HR` flow; missing manager skips step 1 and sets step 2 `activated_at` at submission; `activated_at` of step 2 equals step 1 decision time; reassign does NOT reset `activated_at` but updates `last_action_at`; `GET /approvals/:id` builds `events[]` from `audit_logs` incl. reassignment; HR requester routes `HR` step to `ADMIN`; deactivated manager places approval in Admin Unassigned queue with `reason: APPROVER_DEACTIVATED` and age; double-decision returns `409 CONFLICT`.
   - **Concurrency test:** two simultaneous `POST /leave/requests` against a balance that can only cover one → exactly one succeeds, one fails (`422`), zero negative/overspent balance.
   - Leave lifecycle: `30 Dec–2 Jan` cross-year allocation split; overlap rejection; insufficient balance; cancel releases `pending`; HR revoke (future leave) reverses `used` & restores attendance; revoke of already-started leave rejected (`409`/`422`); leave approval marks `attendance` as `LEAVE`.
   - Attendance correction: employee submits → Manager approves → HR approves → `attendance` updated (`workedMinutes`, `status`, `missedCheckOut = false`); Manager cannot approve non-report (`403`).
   - Negative RBAC & privacy tests: `GET /approvals/overview` returns `403` for Employee/Manager and omits leave reasons; `GET /leave/calendar` for Manager contains only direct reports and omits reasons/attachments; cross-user notification/cancel/approval IDOR checks return `403`/`404`.
   - Reports reconciliation: `leave/utilisation` matches Section 5 `available` & `utilisation_pct` on `30 Dec–2 Jan` split; `corrections-summary` matches `attendance_corrections` rows + `ATTENDANCE_CORRECTED` audit count; CSV/XLSX exports neutralise formulas and write `REPORT_EXPORTED`.
   - Regression: `phase0`, `phase1`, and `phase2` E2E suites stay 100% green!
3. **Migration, Build, Docker & Mobile Verification:**
   - `0004_phase3_leave_and_approval_guards` verified on both clean ephemeral DB (`0001 → 0002 → 0003 → 0004`) and `hrms_dev`.
   - `pnpm lint`, `pnpm test`, `pnpm --filter @hrms/web test`, `pnpm test:e2e`, `pnpm build` (all workspaces).
   - `flutter analyze --no-pub --suppress-analytics`, `flutter test --no-pub --suppress-analytics` (widget tests for `AgeingChip`, `LeaveScreen`, `ApprovalsScreen`, `CorrectionsScreen`), `flutter build apk --debug --no-pub --suppress-analytics`.
   - Docker Compose rebuild (`api` + `web`) and live HTTP smoke checks.

---

## 8. Phase 3 Acceptance Criteria (Roadmap Section 12 — Word-for-Word Baseline)

Phase 3 is complete **only** when every criterion below passes with recorded evidence in `docs/PROGRESS.md`:
1. Balance changes match Section 7.2 exactly (including a `30 Dec–2 Jan` cross-year request).
2. Concurrent leave applications cannot overspend a balance (`SELECT ... FOR UPDATE`).
3. Overlap and insufficient-balance validations reject invalid requests.
4. Attendance shows `LEAVE` after final HR approval.
5. Manager cannot approve requests of non-direct-reports (`403`).
6. An HR user's own leave/correction request routes the `HR` step to `ADMIN` (never self-approved).
7. Changing a user's manager re-points pending `MANAGER` steps to the new manager.
8. Approved attendance correction updates `attendance` (recomputing worked minutes/status).
9. `activated_at` of step 2 equals the step 1 decision time; a reassignment does not change `activated_at` but updates `last_action_at`.
10. With defaults (`OQ-13`), a request pending `47 h` is `NORMAL`, `48 h` is `AGEING`, and `120 h` is `OVERDUE`.
11. `GET /approvals/:id` shows full history including a reassignment, built from `audit_logs` rows (`entity_type = 'APPROVAL'`).
12. Admin sees an approval whose manager was deactivated in `GET /approvals/unassigned` with reason `APPROVER_DEACTIVATED` and its age.
13. `GET /approvals/overview` returns `403` for Employee and Manager and never contains leave reasons or attachments.
14. `GET /leave/calendar` for a Manager contains only direct reports and never reasons or attachments.
15. `GET /reports/leave/utilisation` reproduces the Section 5 `available` formula and `utilisation_pct` for a `30 Dec–2 Jan` request split across years.
16. `GET /reports/attendance/corrections-summary` counts equal `attendance_corrections` rows and `ATTENDANCE_CORRECTED` audit entries.
17. `AgeingChip` and current approver display work on Web and Android; OpenAPI + TS/Dart clients regenerated; migration, lint, unit, E2E, builds, Flutter analyze/test/APK, and Docker stack are all green.

---

## 9. Sequential Implementation Steps (Post-Approval)

1. **Step 1 — Shared Constants & Migration `0004`:** Add Phase 3 `AUDIT_ACTIONS` to `packages/shared`; create & verify forward-only `0004_phase3_leave_and_approval_guards` on clean DB and `hrms_dev`.
2. **Step 2 — Push Adapter & Notifications API:** Add `PushGateway` (`NoopDevPushGateway`) and `GET /notifications` + `POST /notifications/:id/read`.
3. **Step 3 — Holiday CRUD (`org` module):** Implement `/holidays` endpoints + audit logs.
4. **Step 4 — Shared Approval Engine (`approvals` module):** Implement `ageing.util.ts`, `ApprovalsService` (row locks, self-approval routing, `overview`, `unassigned`, audit-derived history, `reassign`), `ApprovalsController`, and upgrade `ApprovalReassignmentHook` in-place (`last_action_at` + `APPROVAL` audit rows).
5. **Step 5 — Leave Management (`leave` module):** Implement `leave-calc.util.ts`, leave types/balances/adjustments, accrual/carry-forward BullMQ job, requests (cross-year split, `FOR UPDATE`, cancel/revoke), calendar, and wire `LeaveApprovalHandler` into `approvals`.
6. **Step 6 — Attendance Corrections (`attendance` extension):** Implement `POST/GET /attendance/corrections` and wire `AttendanceCorrectionApprovalHandler` into `approvals`.
7. **Step 7 — Phase 3 Reports (`reports` extension):** Implement `corrections-summary` and `leave/utilisation` + calendar exports using `ReportExporterService`.
8. **Step 8 — OpenAPI & Client Regeneration:** Export `openapi.json`, regenerate TS (`schema.d.ts`) and Dart (`hrms_api_client`, `build_runner`).
9. **Step 9 — Web & Android UI:** Build `AgeingChip`, `ApprovalTimeline`, Web pages (`/approvals`, `/leave`, `/leave/manage`, `/holidays`, `/attendance/corrections`, `/reports/leave`), and Android *Leave*, *Requests*, and *Approvals* tabs + widget tests.
10. **Step 10 — Full Verification & Evidence:** Run all unit, concurrency, negative RBAC/IDOR, regression (`phase0`–`phase3`), build, Docker, and Flutter checks; record PASS/FAIL evidence in `docs/PROGRESS.md`.
