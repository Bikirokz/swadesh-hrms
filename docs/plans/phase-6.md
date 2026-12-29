# Phase 6 Implementation Plan — Payroll, Bank Payout Sheet & Payslips

**Status:** COMPLETE — Project Owner Approved & Verified, 2026-12-29 (`OQ-12` DECIDED — Option A; `ADR-0007` ACCEPTED — `puppeteer-core` `26.3.0` + Alpine Chromium `142.0.7444.59`; all automated checks & live Docker PDF rendering PASS; physical Android device walkthrough pending owner device test)  
**Target Phase:** Phase 6 — Payroll, Bank Payout Sheet and Payslips (Weeks 12–14)  
**Date Prepared:** 2026-12-25  
**Governing Specification:** `HRMS_MVP_Master_Roadmap_v2.0.md` (Sections 0, 2, 2.1, 3, 4, 5, 7.5, 7.6, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, Appendix A)  
**Accepted ADRs Respected:** `ADR-0001-monorepo-tooling.md`, `ADR-0002-security-crypto.md`, `ADR-0003-infra-adapters.md`, `ADR-0004-phase1-http-upload-csv.md`, `ADR-0005-xlsx-export-library.md`, `ADR-0006-mobile-file-capture.md`, `ADR-0007-payslip-pdf-puppeteer.md`  
**Mandatory Decision Gate:** **`OQ-12`** (**DECIDED 2026-12-29** — Option A; see `docs/OPEN_QUESTIONS.md`)  
**Phase 5 Baseline:** COMPLETE (2026-12-22; migrations `0001`–`0006` applied; `6/6` E2E suites `30/30` PASS; unit `37/37` PASS; Flutter `16/16` PASS; debug APK built; Docker stack healthy; physical Android device walkthrough of ADR-0006 pending owner spot-check)

---

## 1. Objective & Strict Scope Boundary

Phase 6 implements **Payroll Management, Bank Payout Sheet Export, Payslip PDF Generation & Self-Service Download, and the Payroll Summary Report** across API (`apps/api`), OpenAPI + generated TS/Dart clients (`packages/shared`), Web (`apps/web`), and Android (`apps/mobile`).

### Strictly In Scope (Roadmap Section 12 — Phase 6)
1. **Versioned Salary Structures (`/salary-structures`, HR only):** create/list/view versioned rows by `effective_from` (never edited in place; `basic`, `hra`, `other_allowances`, `pf_applicable`, `esi_applicable`, `pt_applicable`, `tds_monthly`). Statutory slabs are **never** auto-computed (HR enters values; Section 13 & 16).
2. **Payroll Runs (`apps/api/src/payroll/`):**
   - `POST /payroll/runs` (create `DRAFT` run for a month/year; one per month), `GET /payroll/runs`, `GET /payroll/runs/:id`, `POST /payroll/runs/:id/recalculate` (refresh `DRAFT` calculations before lock, optional convenience or via run creation/adjustment).
   - **Paid-day & proration engine** per Section 7.5 (all server-side, integer paise using `BigInt` + `round_half_up`).
   - Employment-period scope per Section 7.5 clarification 1 & Section 15 item 8 (`date_of_joining <= month_end` AND (`date_of_exit IS NULL OR date_of_exit >= month_start`), **regardless of `status` or `deleted_at`**).
   - Item review/edit (`PATCH /payroll/items/:id` while `DRAFT`) and **Payroll Adjustments** (`POST /payroll/adjustments`, `GET /payroll/adjustments`, resolution/void of unresolved post-lock `PAID_DAYS` marker rows created in Phases 2–4).
3. **Pre-lock Checks (`GET /payroll/runs/:id/checks`):** unresolved `missed_check_out`, pending leave / week-off / correction requests touching the month, missing/no effective salary structure, negative net pay, unresolved post-lock `PAID_DAYS` placeholder markers, invalid/missing bank details, and bank details changed since run creation (`bank_details_updated_at > run.created_at`). Blocking items stop lock unless `lock_override_reason` is supplied (except hard data-integrity blockers detailed in Section 9).
4. **Atomic Lock (`POST /payroll/runs/:id/lock`):** run becomes immutable (`LOCKED`), persists `salary_snapshot` & `bank_snapshot_enc`, applies unapplied eligible `payroll_adjustments` (`applied_in_run_id`), and — when `settings.add_reimbursement_to_payroll === true` — atomically attaches eligible `APPROVED` claims with `payroll_item_id IS NULL`.
5. **Bank Payout Sheet (`POST /payroll/runs/:id/payout-sheet`, `GET /payroll/runs/:id/payout-exports`, guarded download):** pluggable `BankFormatAdapter` (default CSV), `payment_status = UNPAID && net_pay > 0`, IFSC/account/amount validation + pre-export error report, stored privately as `FilePurpose.PAYOUT_EXPORT`, recorded in `payout_exports`, audit-logged.
6. **Mark Payroll Items Paid (`POST /payroll/runs/:id/mark-paid`):** all or selected items, optional UTR, row-locked atomic update; any reimbursements linked via `payroll_item_id` transition to `PAID` in the same transaction (`paid_amount = total_approved`, `paid_by`, `paid_at`, `payment_ref = utr ?? 'PAYROLL-YYYYMM'`).
7. **Payslips (`apps/api/src/payslip/`, BullMQ queue + Puppeteer HTML→PDF):**
   - `POST /payroll/runs/:id/publish-payslips` (HR only): generates PDFs asynchronously via BullMQ (`PS-YYYYMM-<employee_code>`), stores privately as `FilePurpose.PAYSLIP`, creates `payslips` rows, transitions run `LOCKED → PUBLISHED`, notifies employees in-app + push + email via `MessageGateway` (best-effort after DB commit).
   - `GET /payslips` (own list for all roles; HR sees employee payslips via payroll views) and `GET /payslips/:id/download?disposition=inline|attachment` (strict ownership check, short-lived signed URL ≤ 300s, audit-logged).
8. **Payroll Summary Report (`GET /reports/payroll/summary?month&year`, inside existing `apps/api/src/reports/`):** HR gets full summary + department totals; **Admin gets aggregates only and zero per-employee rows** (`OQ-05` default); Employee & Manager get `403`. Reads stored `payroll_items` only (never recomputes). `DRAFT` runs labelled provisional. Supports `?format=json|csv|xlsx` via `ReportExporterService`.
9. **Worked Examples Document:** `docs/payroll-examples.md` covering mid-month joiner, leaver (deactivated after exit), half-day leave + half-day attendance, unpaid leave (LOP), and adjustment from a locked month — reproduced to the exact paise by unit tests.
10. **Security Hardening on Generic Files Endpoint:** block `FilePurpose.PAYSLIP` and `FilePurpose.PAYOUT_EXPORT` on `GET /files/:id/url` (HTTP `403`), matching the existing `EMPLOYEE_DOCUMENT` safeguard.
11. **Web (`apps/web`) & Android (`apps/mobile`):** HR-only web payroll console (salary structures, payroll run wizard, adjustments, pre-lock checks, lock, payout export, mark paid, publish payslips, payroll summary report); employee payslips view & PDF download on Web (`/payslips`) and Android (*Profile* → *Payslips* + *Home* shortcut, with read-only offline list cache).

### Strictly Out of Scope for Phase 6 (Sections 16 & 17)
- Automated statutory tax slabs (PF/ESI/PT/TDS calculation engines, Form 16, ECR/challan generation).
- Overtime pay, comp-off pay, shift allowances, bonus/loan/advance sub-modules.
- Bulk bank payout CSV for manual reimbursements (Section 16).
- Multi-company / multi-currency / multi-timezone payroll.
- HR Dashboard tile 11 (`GET /reports/hr-dashboard`) and v1.1 detail reports (`/reports/attendance`, `/reports/leave`, `/reports/reimbursements`, `/reports/non-working-day-punches`) → **Phase 7**.
- Live Firebase Cloud Messaging (remains `NoopDevPushGateway`; no Firebase deps).
- Any Post-MVP or Future Enterprise feature.

---

## 2. Repository Inspection & Reuse Inventory

Inspected against the actual repository state on 2026-12-25:

### Ready to Reuse (Zero Duplication)
| Existing Asset | File Path | Reuse in Phase 6 |
| --- | --- | --- |
| Prisma Payroll tables & enums | `apps/api/prisma/schema.prisma` (`0001_init`) | `SalaryStructure`, `PayrollRun`, `PayrollItem`, `PayrollAdjustment`, `PayoutExport`, `Payslip`, `ReimbursementClaim.payrollItemId`, `PayrollRunStatus`, `PayrollAdjustmentKind`, `PaymentStatus`, `FilePurpose.{PAYSLIP, PAYOUT_EXPORT}` **already exist** |
| Settings keys & defaults | `packages/shared/src/constants/index.ts`, `apps/api/prisma/seed.ts` | `ADD_REIMBURSEMENT_TO_PAYROLL` (`false`), `PAYROLL_DAY_DIVISOR` (`'CALENDAR_DAYS'`), `PAYROLL_ROUNDING` (`'ROUND_HALF_UP_PAISE'`), `SIGNED_URL_TTL_SECONDS` (`300`), `COMPANY_TIME_ZONE` (`'Asia/Kolkata'`) |
| Error code | `packages/shared/src/constants/index.ts` | `ERROR_CODES.PAID_DAYS_OUT_OF_RANGE` already exists |
| Bank encryption & masking | `apps/api/src/common/crypto/crypto.util.ts`, `apps/api/src/users/users.service.ts` | `encryptAesGcm`, `decryptAesGcm`, `maskBankAccount`, `sha256Hex`, `BANK_ENCRYPTION_KEY` (already redacted in `app-logger.service.ts` and `audit.service.ts`) |
| IFSC validation rule | `apps/api/src/users/dto/users.dto.ts` line 255 | Existing regex `/^[A-Z]{4}0[A-Z0-9]{6}$/` reused in payout validation |
| Integer paise helpers | `apps/api/src/reimbursement/reimbursement.util.ts` | `toSafePaise`, `paiseToExactDecimal` (avoid floating-point math) |
| Date & employment-period utils | `apps/api/src/attendance/geofence.util.ts` | `getMonthDateRange`, `isWithinEmploymentPeriod`, `addDaysToDateStr`, `diffDaysInclusive`, `toDateOnlyUtc`, `resolveCalendarDayClassification` |
| Reimbursement locking guard | `apps/api/src/reimbursement/reimbursement.service.ts` | `markPaid` / `markPaidBulk` already reject claims where `payroll_item_id IS NOT NULL` with `409 CONFLICT` |
| Private S3/MinIO storage | `apps/api/src/files/s3-storage.service.ts` | `putPrivateObject` (`ServerSideEncryption: 'AES256'`), `getSignedDownloadUrl` (≤ 300s) |
| CSV/XLSX streaming exporter | `apps/api/src/reports/report-exporter.service.ts` | `writeCsvResponse`, `writeXlsxResponse`, `neutralizeFormulaString`, 50,000-row cap |
| Notifications & Email | `apps/api/src/notifications/notifications.service.ts`, `apps/api/src/messaging/dev-message-gateway.service.ts` | In-app + `NoopDevPushGateway`; `MessageGateway.sendEmail` (Mailpit SMTP) for payslip-published emails |
| BullMQ queue/worker pattern | `apps/api/src/attendance/attendance-nightly.service.ts` | Redis-backed `Queue` + `Worker` (`concurrency: 1`, disabled under `NODE_ENV === 'test'`) |
| UI formatting | `apps/web/src/lib/format.ts`, `apps/mobile/lib/features/reimbursements/reimbursements_screen.dart` | `formatInrPaise`, `formatIndianDate`, `formatIndianDateTime` |

### Critical Findings Discovered During Inspection
1. **Unresolved post-lock placeholder markers from Phases 2–4:**
   - `apps/api/src/attendance/attendance.service.ts` (lines 919–929)
   - `apps/api/src/attendance/corrections.service.ts` (lines 182–192)
   - `apps/api/src/weekoff/weekoff.service.ts` (lines 225–235)
   - All three insert `payroll_adjustments` rows with `kind = PAID_DAYS`, `sourceRunId = lockedRun.id`, `amount = BigInt(0)`, **`paidDaysDelta = 0`**.
   - **Consequence:** Do **NOT** add a DB `CHECK (paid_days_delta <> 0)` constraint (would conflict with existing/future placeholder markers). Instead, Phase 6 must enforce `paid_days_delta !== 0` on HR-created `PAID_DAYS` adjustments in the API, and surface any unapplied `PAID_DAYS` row with `paidDaysDelta == 0` in pre-lock checks so HR either resolves it with the actual delta or explicitly dismisses/soft-deletes it with a mandatory reason.
2. **Generic files endpoint gap (`apps/api/src/files/files.controller.ts` lines 181–200):**
   - Currently blocks only `FilePurpose.EMPLOYEE_DOCUMENT`, and permits `ADMIN` & `HR` on all other purposes.
   - **Consequence:** Phase 6 must also return **`403 FORBIDDEN`** on `GET /files/:id/url` for `FilePurpose.PAYSLIP` (Admin must not access another employee's payslip!) and `FilePurpose.PAYOUT_EXPORT` (contains decrypted bank account numbers; HR-only!).
3. **Alpine container + Puppeteer (`apps/api/Dockerfile`):**
   - Current image is `node:22.16.0-alpine3.22` with no Chromium or fonts installed.
   - Handled by **`docs/adr/ADR-0007-payslip-pdf-puppeteer.md`** (`PROPOSED`).
4. **Missing payroll module & frontend routes:**
   - No `apps/api/src/payroll/` or `apps/api/src/payslip/` exists yet; `AppModule` has no payroll/payslip imports.
   - No Web routes for `/payroll`, `/salary-structures`, `/payslips`, or `/reports/payroll`.
   - No Android `PayslipsScreen` or route in `app_router.dart` / `ProfileScreen` / `HomeScreen`.

---

## 3. Mandatory OQ-12 Decision Gate (**UNRESOLVED — BLOCKING**)

> **Status:** `OPEN — Blocking Phase 6 implementation start`. No valuation rule has been silently selected. Implementation of Phase 6 **must not start** until the Project Owner explicitly signs off on **all four parts** of `OQ-12`.

### 3.1 Exact Unresolved Question (`docs/OPEN_QUESTIONS.md` & Roadmap Section 19)
> *"Payroll edge cases: confirm the net-pay formula; employee in scope with no effective salary structure; negative net pay; and the proposed `PAID_DAYS` adjustment valuation for post-lock corrections."*

### 3.2 Current Roadmap Wording & Implementation Implications
- **Net-pay formula (Section 7.5 clarification 2, Section 15 item 9, Appendix A R-2):** `gross = sum(earning components) + EARNING adjustments (+ post-lock PAID_DAYS valuation)`; `total_deductions = sum(deduction components) + DEDUCTION adjustments`; `net_pay = gross − total_deductions + reimbursements_added`. Payout sheet amount equals `net_pay`.
- **No effective salary structure (Section 7.5):** An employee in scope for the month with no `salary_structures` row having `effective_from <= month_end` cannot have earnings computed. Blocking condition before lock.
- **Negative net pay (Section 7.5 & OQ-12 default):** Never exported on the bank payout sheet (`net_pay > 0` filter).
- **Post-lock `PAID_DAYS` carry-forward valuation (Section 7.5 clarification 3):**
  > *"For a correction discovered after the source payroll run is LOCKED, the locked item is never changed. The correction is carried to the next unlocked run as an unapplied `PAID_DAYS` adjustment linked to `source_run_id` and `target_run_id`. Its monetary `amount` is calculated from the source run's locked salary snapshot: `round_half_up((sum of monthly earning components in source salary_snapshot ÷ source calendar_days) × paid_days_delta)`, in paise. Positive deltas increase gross; negative deltas reduce gross. In the target run this amount is included once in the signed payroll-adjustment earnings total; the target run's own `paid_days` is not changed because the delta belongs to the source period."*
- **Existing codebase implication:** Phases 2–4 already create `payroll_adjustments` rows with `source_run_id` set and `paid_days_delta = 0`, `amount = 0` as placeholder markers whenever a correction/week-off swap touches a `LOCKED`/`PUBLISHED` run.

### 3.3 Available Valuation Approaches (for Post-Lock `PAID_DAYS` Carry-Forward)

| Option | Valuation Formula | Pros | Cons / Risks |
| --- | --- | --- | --- |
| **A — Source-snapshot calendar-day rate *(Roadmap proposed default)*** | `round_half_up((sum(source salary_snapshot monthly earnings) ÷ source calendar_days) × paid_days_delta)` in paise | Exact economic value of the day actually worked/corrected in the source month; immune to later salary revisions; deterministic & reproducible; matches existing schema (`salary_snapshot` + `calendar_days`) | Slight difference vs per-component rounding sum of ±1 paise if a source month had many components; requires source `salary_snapshot` & `calendar_days` to be intact |
| **B — Target-month salary & calendar-day rate** | `round_half_up((sum(target monthly earnings) ÷ target calendar_days) × paid_days_delta)` in paise | Slightly simpler to read alongside current month's payslip | **Distorts pay** when an employee received a raise/revision or when Feb (28/29) differs from Jan/Mar (31); **violates** Roadmap Section 7.5 (*"must not estimate from the target month's salary"*) |
| **C — Per-component delta replay using source snapshot** | Recompute `round_half_up(comp × (source_paid + delta) ÷ source_cal) − round_half_up(comp × source_paid ÷ source_cal)` per earning component, sum | Eliminates even ±1 paise rounding variance vs recalculating the source month as if it had never been locked; exact match for HRA/Basic breakdowns | More complex when multiple sequential post-lock adjustments hit the same source item; harder for HR to hand-verify with one formula |
| **D — Manual HR-entered rupee amount only (no server valuation)** | HR enters `EARNING`/`DEDUCTION` rupee amount manually | Zero formula ambiguity | Loses day-count traceability, breaks Roadmap Section 7.5 (`amount` must be server-derived), increases human calculation error risk |

### 3.4 Impact on Calculations, Historical Records, Adjustments & Auditability
- **Historical records:** Under ALL options (A–D), locked/published `payroll_runs` and `payroll_items` remain **strictly immutable**.
- **Target run `paid_days`:** Under Option A (and C), target month's `paid_days` & `lop_days` stay true to the target month's attendance; only gross/net reflects the signed `source_run` adjustment line (clearly labelled e.g. `"Arrears / Recovery: +1.00 paid day (Dec 2026)"`).
- **Auditability:** Option A stores `source_run_id`, `paid_days_delta`, server-computed `amount`, and `reason`, allowing any auditor to re-verify `amount` solely from immutable source snapshots (`source.salary_snapshot`, `source.calendar_days`). Option C also requires knowing the cumulative prior delta order.

### 3.5 Recommended Approach & Justification
- **Recommend Option A** (Roadmap Section 7.5 clarification 3 proposed default):
  1. It faithfully values the corrected day at the exact salary and divisor of the month the employee worked (`source salary_snapshot ÷ source calendar_days`).
  2. It avoids ordering complexity across multiple adjustments to the same source run (unlike Option C) and avoids raise/month-length distortion (unlike Option B).
  3. It keeps `amount` strictly server-derived (preventing manual entry mistakes unlike Option D) and requires zero schema changes.
- **Additional `OQ-12` sub-decisions recommended for confirmation:**
  - **Sub-decision 1 (Net-pay formula):** Confirm `net_pay = gross − total_deductions + reimbursements_added` (Section 15 item 9).
  - **Sub-decision 2 (Missing salary structure):** Confirm **hard block** on lock (even with `lock_override_reason`? Recommended: hard block on lock; draft creation skips/flags the employee as `MISSING_SALARY_STRUCTURE` so HR can add the structure and recalculate).
  - **Sub-decision 3 (Negative net pay):** Confirm never exported on payout CSV (`net_pay > 0` filter) and flagged in pre-lock checks (HR must supply `lock_override_reason` or adjust deductions).
  - **Sub-decision 4 (Phase 2–4 placeholder markers):** Confirm pre-lock check blocks locking any target run while unresolved `paid_days_delta = 0` markers exist for eligible employees until HR enters the real signed `paid_days_delta` or explicitly voids them with a mandatory reason.
  - **Sub-decision 5 (`source` monthly earnings definition):** Confirm whether `sum(source salary_snapshot monthly earnings)` equals `basic + hra + sum(other_allowances)` (all earning components in `salary_snapshot`).

### 3.6 Exact Decision Required from Project Owner
Please record a formal decision for `OQ-12` covering:
1. Net-pay formula confirmation (`gross − total_deductions + reimbursements_added`).
2. Missing effective salary structure handling (hard block before lock vs overrideable).
3. Negative net-pay handling (block export + overrideable lock vs hard block lock).
4. Post-lock `PAID_DAYS` carry-forward valuation choice (**Option A** recommended / B / C / D) and confirmation of `paid_days_delta = 0` marker resolution workflow.

---

## 4. Payroll Calculation Methodology (Exact Integer-Paise Math)

All monetary math uses **`BigInt` integer paise**. Floating-point arithmetic is **prohibited** anywhere in calculation, storage, serialization, or export (Section 18.4).

### 4.1 Rounding Primitive (`roundHalfUpDiv`)
For signed numerator `n: bigint` and positive denominator `d: bigint`:
- `roundHalfUpDiv(n, d)`: computes exact `floor(|n| / d)`, increments magnitude by `1` iff `(2 * (|n| % d)) >= d`, then restores original sign (symmetric half-away-from-zero, standard for Indian payroll rounding).
- Verified by `toSafePaise()` (`Number.isSafeInteger()` check) when serializing to JSON.

### 4.2 Exact `paid_days` & `lop_days` (in hundredths of a day — integer basis points!)
To avoid float rounding issues with `0.5` or `0.25` day deltas, represent day counts internally in **hundredths (`dayUnits`, e.g. `1.00 = 100`, `0.50 = 50`)**:
- `scope_start = max(date_of_joining, month_start)`
- `scope_end = min(date_of_exit ?? month_end, month_end)`
- `days_in_scope = diffDaysInclusive(scope_start, scope_end)` (integer; if `< 0`, user is not in scope)
- For each company-local calendar date `d` in `[scope_start, scope_end]`:
  - `HOLIDAY` or `WEEKOFF` → `100` (`1.00`)
  - `PRESENT` → `100` (`1.00`)
  - `HALF_DAY` → `50` (`0.50`), **plus `50` (`0.50`)** iff an approved `HALF_DAY` **paid** leave request (`is_paid = true`) covers date `d` (never > `100`!)
  - `LEAVE` (full day) → `100` if `leaveType.isPaid === true`, else `0` (LOP)
  - `ABSENT` (or missing attendance row for a finalised day) → `0`
  - Calendar precedence (`HOLIDAY > WEEKOFF > LEAVE`) wins over punches (`worked_on_non_working_day = true` earns `1.00` once, no extra pay).
- **DRAFT-run `PAID_DAYS` adjustments** (`source_run_id IS NULL`): sum `paid_days_delta` into `adjusted_paid_days = base_paid_days + sum(draft_deltas)`. Reject if `< 0` or `> days_in_scope` with **`422 PAID_DAYS_OUT_OF_RANGE`**.
- `lop_days = days_in_scope - paid_days`.
- Stored in PostgreSQL as `Decimal(5,2)`.

### 4.3 Component Proration & Item Totals
- Effective salary structure: latest non-deleted `salary_structures` row for `user_id` where `effective_from <= month_end` (`ORDER BY effective_from DESC LIMIT 1`).
- `calendar_days`: number of calendar days in `(year, month)` (`28`/`29`/`30`/`31`, from `settings.payroll_day_divisor = 'CALENDAR_DAYS'`).
- Each monthly earning component (`basic`, `hra`, each item in `other_allowances[]`):
  - `prorated_paise = roundHalfUpDiv(monthly_paise * BigInt(paid_day_units), BigInt(calendar_days) * 100n)`
- Deductions (`pf`, `esi`, `pt`, `tds_monthly`): HR-entered per employee structure (not prorated in v1 unless structure explicitly flags otherwise; per Section 7.5 & Section 13, current schema stores `pf_applicable`, `esi_applicable`, `pt_applicable`, `tds_monthly`, plus optional manual deduction amounts entered in `PATCH /payroll/items/:id` or `salary_structures.deductions`? — **WAIT, check schema!**).
  - **Schema observation:** `salary_structures` has `pf_applicable (bool)`, `esi_applicable (bool)`, `pt_applicable (bool)`, `tds_monthly (bigint)` — it does **not** have numeric columns `pf_amount`, `esi_amount`, `pt_amount`!
  - Per Section 13 (*"Statutory deductions (PF, ESI, PT, TDS) are configurable fields per employee; the system does not auto-compute statutory slabs in v1 – HR enters them"*), we should store HR-entered statutory deduction amounts **either** as optional keys inside `other_allowances`? No, polluting earnings JSON is ugly! Better: add nullable/default-0 JSONB column `statutory_deductions` (e.g. `{ pf: 0, esi: 0, pt: 0 }`) OR three `BigInt @default(0)` columns (`pf_monthly`, `esi_monthly`, `pt_monthly`) in forward-only migration `0007`, **OR** allow HR to enter them via `PATCH /payroll/items/:id` `deductions` JSON (stored directly on `payroll_items.deductions`).
  - **Recommended minimal design (documented for owner approval in Section 12):** add `pf_monthly BIGINT NOT NULL DEFAULT 0`, `esi_monthly BIGINT NOT NULL DEFAULT 0`, `pt_monthly BIGINT NOT NULL DEFAULT 0` on `salary_structures` (keeps boolean `*_applicable` flags intact and makes statutory deductions versioned alongside `tds_monthly` without auto-computing slabs!).
- **Adjustments:**
  - `EARNING` adjustments → added to `gross` (positive)
  - `DEDUCTION` adjustments → added to `total_deductions` (positive)
  - Post-lock `PAID_DAYS` carry-forward *(once `OQ-12` approved — Option A proposed)* → signed paise `amount` added to earning adjustments inside `gross` (positive increases `gross`, negative reduces `gross`).
  - `adjustments_total` = informational signed sum (`+EARNING - DEDUCTION + postLockPaidDays`).
- **Totals (Section 7.5 clarification 2 & Section 15 item 9):**
  - `gross = sum(prorated_earnings) + earning_adjustments + post_lock_paid_days_amount`
  - `total_deductions = sum(deduction_components) + deduction_adjustments`
  - `reimbursements_added = sum(attached APPROVED claims.total_approved)` (at lock, when `add_reimbursement_to_payroll === true`; `0` before lock or when setting is `false`)
  - **`net_pay = gross - total_deductions + reimbursements_added`**

### 4.4 Worked Examples to Ship in `docs/payroll-examples.md`
Exact hand-computed paise tables + matching Jest unit tests for:
1. **Mid-month joiner** (e.g. joined `16 Apr 2026`, `calendar_days = 30`, `days_in_scope = 15`).
2. **Leaver deactivated after last working day** (e.g. `date_of_exit = 2026-04-20`, `status = INACTIVE`, included in April run with `days_in_scope = 20`).
3. **Half-day attendance + approved paid half-day leave** on the same date → `0.5 + 0.5 = 1.0` paid day (never > 1.0).
4. **Unpaid leave (`LOP`)** full day → `0.0` paid day (`lop_days += 1`).
5. **Post-lock `PAID_DAYS` carry-forward adjustment** from locked source month (exact value finalized once `OQ-12` is signed off!).
6. **Reimbursement attached at lock** (`net_pay = gross - total_deductions + reimbursements_added`).

---

## 5. Data Model & Forward-Only Migration Strategy

Existing tables from `0001_init` remain intact (no destructive changes, no edits to `0001`–`0006`).

### Proposed Migration: `0007_phase6_payroll_indexes_and_deductions`
1. **Versioned HR-entered statutory deduction columns on `salary_structures`** *(pending Owner confirmation with plan)*:
   - `pf_monthly BIGINT NOT NULL DEFAULT 0`
   - `esi_monthly BIGINT NOT NULL DEFAULT 0`
   - `pt_monthly BIGINT NOT NULL DEFAULT 0`
   *(Preserves existing `pf_applicable`, `esi_applicable`, `pt_applicable`, and `tds_monthly`; zero auto-slab math.)*
2. **Performance & integrity indexes:**
   - `payroll_items_run_id_payment_status_idx` on `payroll_items(run_id, payment_status)`
   - `payroll_adjustments_user_applied_idx` on `payroll_adjustments(user_id, applied_in_run_id)`
   - `payroll_adjustments_source_applied_idx` on `payroll_adjustments(source_run_id, applied_in_run_id)`
   - `payroll_adjustments_target_applied_idx` on `payroll_adjustments(target_run_id, applied_in_run_id)`
   - `payout_exports_run_id_created_at_idx` on `payout_exports(run_id, created_at)`
   - `reimbursement_claims_payroll_item_id_idx` partial index on `reimbursement_claims(payroll_item_id) WHERE payroll_item_id IS NOT NULL`
3. **Explicitly NOT added:** NO `CHECK (paid_days_delta <> 0)` on `payroll_adjustments` (would break existing Phase 2–4 placeholder marker rows).
4. **Migration verification protocol (Section 18.1 & 18.4):**
   - Apply on a **clean ephemeral database** (`0001 → 0002 → 0003 → 0004 → 0005 → 0006 → 0007`, then drop).
   - Apply on **`hrms_dev`** (copy/live dev DB with Phase 0–5 data intact) and confirm indexes via `pg_indexes`. Never touch Production.

---

## 6. API Contracts (`/api/v1`, JSON, Bearer Auth)

Every endpoint annotated in OpenAPI; `packages/shared` TS (`schema.d.ts`) and Dart (`hrms_api_client`) regenerated in the same change. Money serialized strictly as **integer paise** (`Number.isSafeInteger()` verified via `toSafePaise`) with `currency: 'INR'`.

### 6.1 Salary Structures (HR only — Employee/Manager/Admin get `403`)
| Method & Path | Purpose | Key Validation / Audit |
| --- | --- | --- |
| `GET /salary-structures?user_id&page&limit` | List versioned salary structures (filter by employee) | HR only |
| `GET /salary-structures/:id` | Single salary structure | HR only |
| `POST /salary-structures` | Create new effective-dated version (`user_id`, `effective_from`, `basic`, `hra`, `other_allowances[]`, `pf_applicable`, `esi_applicable`, `pt_applicable`, `pf_monthly`, `esi_monthly`, `pt_monthly`, `tds_monthly`) | Never edits in place; unique `(user_id, effective_from)` → `409`; audit `SALARY_STRUCTURE_CREATED` |

### 6.2 Payroll Runs, Items & Adjustments (HR only — Employee/Manager/Admin get `403`)
| Method & Path | Purpose | Key Validation / Audit |
| --- | --- | --- |
| `GET /payroll/runs?year&page&limit` | List payroll runs | HR only |
| `POST /payroll/runs` | Create `DRAFT` run (`month`, `year`) and compute all in-scope items | Unique `(year, month)` → `409`; audit `PAYROLL_RUN_CREATED` |
| `GET /payroll/runs/:id` | Run header + paginated items (masked bank last 4 + `bankDetailsUpdatedAt` + `bankChangedSinceRunCreated`) | HR only |
| `POST /payroll/runs/:id/recalculate` | Recompute `DRAFT` run items from latest attendance/leave/salary/draft adjustments | `409` if not `DRAFT`; audit `PAYROLL_RUN_RECALCULATED` |
| `GET /payroll/runs/:id/checks` | Pre-lock checks report (all blockers & warnings) | HR only |
| `PATCH /payroll/items/:id` | Update `DRAFT` item deductions/override notes (cannot overwrite locked items or directly mutate `reimbursements_added`/`net_pay`) | `409` if run not `DRAFT`; recomputes totals server-side; audit `PAYROLL_ITEM_UPDATED` |
| `GET /payroll/adjustments?user_id&source_run_id&target_run_id&unapplied` | List adjustments & unresolved `paidDaysDelta = 0` markers | HR only |
| `POST /payroll/adjustments` | Create `EARNING`, `DEDUCTION`, or `PAID_DAYS` adjustment (`reason` mandatory; `amount` ignored/forbidden for `PAID_DAYS`) | Blocks post-lock `PAID_DAYS` until `OQ-12` approved; validates `PAID_DAYS_OUT_OF_RANGE` (`422`); audit `PAYROLL_ADJUSTMENT_CREATED` |
| `PATCH /payroll/adjustments/:id` | Resolve an unresolved `paidDaysDelta = 0` post-lock marker (supply signed `paid_days_delta` + `reason`) or update unapplied adjustment before lock | `409` if `applied_in_run_id IS NOT NULL`; audit `PAYROLL_ADJUSTMENT_UPDATED` |
| `DELETE /payroll/adjustments/:id` | Soft-delete an unapplied adjustment / dismiss a zero-impact placeholder marker (`reason` mandatory) | `409` if `applied_in_run_id IS NOT NULL`; audit `PAYROLL_ADJUSTMENT_DELETED` |
| `POST /payroll/runs/:id/lock` | Atomically lock `DRAFT` run (`lock_override_reason?`), snapshot salary & bank, apply adjustments, attach eligible reimbursements if `add_reimbursement_to_payroll` | Row locks (`SELECT ... FOR UPDATE`); audit `PAYROLL_RUN_LOCKED` |
| `POST /payroll/runs/:id/payout-sheet` | Validate bank details & generate payout file (`format` default `csv`, optional `adapter` key) | `409` if `DRAFT`; pre-export error report for invalid IFSC/account/`net_pay <= 0`; writes `payout_exports` + audit `PAYOUT_EXPORT_GENERATED` |
| `GET /payroll/runs/:id/payout-exports` | List export metadata for run | HR only |
| `GET /payroll/runs/:id/payout-exports/:exportId/download` | Guarded signed URL (≤ 300s) for `PAYOUT_EXPORT` file | HR only; audit `PAYOUT_EXPORT_ACCESSED` |
| `POST /payroll/runs/:id/mark-paid` | Mark all or selected `UNPAID` items `PAID` (`item_ids?`, `utr?`, `paid_at?`); marks linked reimbursements `PAID` atomically | `409` if `DRAFT` or already `PAID`; audit `PAYROLL_ITEMS_MARKED_PAID` |
| `POST /payroll/runs/:id/publish-payslips` | Queue BullMQ payslip PDF generation, mark run `PUBLISHED` once complete (or track per-item generation status), notify employees | `409` if `DRAFT`; audit `PAYSLIPS_PUBLISH_REQUESTED` & `PAYSLIPS_PUBLISHED` |

### 6.3 Payslips (Self-service + HR)
| Method & Path | Roles | Purpose |
| --- | --- | --- |
| `GET /payslips?year&page&limit` | All authenticated | Lists **only own** published payslips (`PS-YYYYMM-<employee_code>`, month, year, net pay, published date) |
| `GET /payslips/:id/download?disposition=inline|attachment` | Owner (or HR) | Checks ownership (**Admin gets `403`** for someone else's payslip, Manager gets `403`); writes `PAYSLIP_ACCESSED` audit; returns signed URL ≤ 300s |

### 6.4 Payroll Summary Report (Section 7.6 & `OQ-05`)
| Method & Path | Roles | Notes |
| --- | --- | --- |
| `GET /reports/payroll/summary?month&year&department_id&format=json|csv|xlsx` | **HR** (full + dept totals); **Admin** (**aggregates only**, zero per-employee fields/rows); Employee/Manager → **`403`** | Reads stored `payroll_items` only (never recomputes); `isProvisional: true` when `status === DRAFT`; CSV/XLSX via `ReportExporterService` + `REPORT_EXPORTED` audit |

### 6.5 Audit Actions to Add (`packages/shared/src/constants/index.ts`)
`SALARY_STRUCTURE_CREATED`, `PAYROLL_RUN_CREATED`, `PAYROLL_RUN_RECALCULATED`, `PAYROLL_ITEM_UPDATED`, `PAYROLL_ADJUSTMENT_CREATED`, `PAYROLL_ADJUSTMENT_UPDATED`, `PAYROLL_ADJUSTMENT_DELETED`, `PAYROLL_RUN_LOCKED`, `PAYOUT_EXPORT_GENERATED`, `PAYOUT_EXPORT_ACCESSED`, `PAYROLL_ITEMS_MARKED_PAID`, `PAYSLIPS_PUBLISH_REQUESTED`, `PAYSLIPS_PUBLISHED`, `PAYSLIP_ACCESSED`, `PAYSLIP_ACCESS_DENIED`.

*(New error codes if needed: `PAYROLL_LOCK_BLOCKED`, `MISSING_SALARY_STRUCTURE`, `PAYOUT_VALIDATION_FAILED`, `PAYROLL_IMMUTABLE` — alongside existing `PAID_DAYS_OUT_OF_RANGE`, `CONFLICT`, `FORBIDDEN`, `NOT_FOUND`.)*

---

## 7. Web & Android Implementation Requirements (Section 11)

All tokens strictly from `packages/shared/design-tokens` (`#1F4EA3` Primary, `#16A394` Teal/Paid, `#2E7D32` Success/Approved, `#ED8B00` Warning/Pending, `#C62828` Danger/Error, `#F6F8FB` Background, `#FFFFFF` Surface, `#E1E6EE` Border). Indian formatting: **`₹ 1,23,456.00`**, dates **`DD MMM YYYY`**, 12-hour AM/PM.

### 7.1 Web Console (`apps/web`)
- **`/salary-structures` (HR only):** searchable employee selector, effective-dated version history table, *Add New Version* modal (earnings in ₹ converted cleanly to integer paise; HR-entered statutory deductions PF/ESI/PT/TDS).
- **`/payroll` (HR only):** runs list (month, year, status badge `DRAFT`/`LOCKED`/`PUBLISHED`, headcount, total net pay, *Create Run* button).
- **`/payroll/[id]` (HR only — Run Wizard):** guided steps matching Section 11:
  1. *Review* (employee table with `paid_days`, `lop_days`, gross, deductions, reimbursements, net pay, masked bank last 4, `bank_details_updated_at` warning badge when modified post-creation, item detail/adjustments drawer).
  2. *Pre-lock Checks* (blocking & warning cards; link to resolve unresolved `paidDaysDelta = 0` markers; override reason input where allowed).
  3. *Lock* (confirm dialog explaining immutability + reimbursement attachment if `add_reimbursement_to_payroll` is enabled).
  4. *Export Payout Sheet* (pre-export validation errors table; CSV download via guarded signed URL; export history table).
  5. *Mark Paid* (select all/individual `UNPAID` items, optional UTR, confirm dialog).
  6. *Publish Payslips* (trigger generation, live generation progress count, completion indicator).
- **`/reports/payroll` (HR + Admin):** month/year + department filter, summary KPI cards (provisional banner for `DRAFT`), department totals table, CSV/XLSX buttons via `apiFetchBlob`. **Admin view shows aggregates only (no employee table).**
- **`/payslips` (all roles):** employee's own payslips list with inline view / PDF download via signed URL.
- **`AppShell.tsx`:** role-gated nav links (*Salary Structures*, *Payroll*, *Payroll Summary*, *My Payslips*).

### 7.2 Android App (`apps/mobile`)
HR/Admin payroll consoles are **web-only** (Roadmap Section 11). Android adds only employee self-service:
- **`PayslipsScreen` (`apps/mobile/lib/features/payslips/payslips_screen.dart`):**
  - Month/year list with `PS-YYYYMM-<employee_code>`, net pay in `₹ 1,23,456.00`, published date, status chip (`Paid` teal / `Published`).
  - Read-only offline cache via `FlutterSecureStorage` (metadata only, never caching bank numbers or signed URLs).
  - *View / Download PDF* fetches a fresh short-lived signed URL from `GET /payslips/:id/download` and hands off to the OS PDF viewer/share sheet *(Note: verify whether launching a signed HTTPS URL requires an ADR-approved plugin like `url_launcher` or a minimal Android Intent — flag before coding so no unapproved dependency is added!)*.
- **Navigation wiring:** link from **`ProfileScreen`** (*My Payslips*) and shortcut card on **`HomeScreen`** (Section 11). Register route `/payslips` in `app_router.dart`.

---

## 8. RBAC, Privacy & Security Controls

| Capability | Employee | Manager | HR | Admin |
| --- | --- | --- | --- | --- |
| Salary structures CRUD/view | `403` | `403` | **Y** | `403` |
| Payroll runs, items, checks, adjustments, lock, payout export, mark paid, publish payslips | `403` | `403` | **Y** | `403` |
| `GET /reports/payroll/summary` | `403` | `403` | **Y** (full + dept) | **A** (aggregates only, zero per-employee rows) |
| `GET /payslips` & `GET /payslips/:id/download` | Own only | Own only | Own (+ HR view) | Own only (`403` on others) |
| `GET /files/:id/url` for `PAYSLIP` / `PAYOUT_EXPORT` | `403` | `403` | `403` | `403` |

- **Bank details:** decrypted strictly in memory during payout CSV generation (`decryptAesGcm(bankSnapshotEnc, BANK_ENCRYPTION_KEY)`). Never logged, never stored in `audit_logs`, never returned in unmasked JSON APIs.
- **Payslip PDF rendering security (`ADR-0007`):**
  - Strictly offline HTML template (embedded CSS, zero CDN fonts/images).
  - Puppeteer request interception aborts all external requests (`http://`, `https://`, `file://`) to prevent SSRF / local file read.
  - Every dynamic string (employee name, designation, department, bank holder name, adjustment reason) is HTML-escaped before injection.
- **Payout sheet CSV:** `BankFormatAdapter` interface with default `DefaultCsvBankFormatAdapter`. Columns exactly per Section 7.5 step 5: `Sr No, Employee Code, Beneficiary Name, Account Number, IFSC, Amount, Payment Mode, Narration, Employee Email`. Formula-injection neutralization applied to free-text fields (`Beneficiary Name`, `Narration`, `Employee Email`); numeric `Account Number` & `Amount` (`paiseToExactDecimal`) formatted cleanly without scientific notation or floats. Note: `Account Number` validation rejects non-digit/unexpected leading formula chars before export.
- **Signed URLs:** max TTL `min(settings.signed_url_ttl_seconds, 300)` seconds; `audit_logs` never stores signed URLs, PDF bytes, CSV contents, or bank account numbers.
- **IDOR tests:** Employee A attempting `GET /payslips/<B_id>/download` → `403`/`404`; Admin attempting `GET /payslips/<A_id>/download` → `403`; any user attempting `GET /files/<payslip_or_payout_file_id>/url` → `403`.

---

## 9. Payroll Locking, Reimbursement Integration & Post-Lock Adjustments

### 9.1 Atomic Lock Transaction (`POST /payroll/runs/:id/lock`)
Executed inside a single `prisma.$transaction`:
1. `SELECT ... FROM payroll_runs WHERE id = $1 FOR UPDATE` → verify `status === DRAFT`.
2. Re-run pre-lock checks:
   - **Hard blockers (cannot override):** missing effective `salary_structures` for any in-scope employee; unresolved `PAID_DAYS` adjustment with `paid_days_delta = 0` for any employee; missing source `salary_snapshot` / `calendar_days` for a post-lock `PAID_DAYS` adjustment; `PAID_DAYS_OUT_OF_RANGE`.
   - **Overrideable blockers (require non-empty `lock_override_reason`):** unresolved `missed_check_out`, pending leave/week-off/correction requests overlapping the month, negative `net_pay`, missing/invalid bank details, bank details updated after run creation.
3. Recompute final `payroll_items` inside the transaction with deterministic ordering (`user_id ASC`):
   - Lock applicable unapplied `payroll_adjustments` (`SELECT ... FOR UPDATE`) and set `applied_in_run_id = run.id`.
   - Snapshot `salary_snapshot` (JSON) and `bank_snapshot_enc` (copy of `users.bank_account_no_enc`, `bank_ifsc`, `bank_account_name`).
   - If `settings.add_reimbursement_to_payroll === true`: lock eligible claims (`SELECT ... FROM reimbursement_claims WHERE status = 'APPROVED' AND payroll_item_id IS NULL AND deleted_at IS NULL ORDER BY id ASC FOR UPDATE`), attach each to its employee's `payroll_item` (`payroll_item_id = item.id`), add `total_approved` to `reimbursements_added`, recompute `net_pay = gross - total_deductions + reimbursements_added`.
4. Update `payroll_runs`: `status = LOCKED`, `locked_at = now()`, `lock_override_reason`.
5. Write `PAYROLL_RUN_LOCKED` audit entry (counts, totals, override reason — no bank numbers).

### 9.2 Paid-Exactly-Once Guarantee with Reimbursements
- Concurrent `POST /reimbursements/:id/mark-paid` vs `POST /payroll/runs/:id/lock` both acquire `SELECT ... FOR UPDATE` on `reimbursement_claims` → **exactly one wins**, the other sees either `payroll_item_id IS NOT NULL` or `status === PAID` and fails cleanly with `409 CONFLICT` / skips already-paid claim!
- When `POST /payroll/runs/:id/mark-paid` marks a `payroll_item` `PAID`, every claim with `payroll_item_id = item.id` and `status = APPROVED` transitions to `PAID` (`paid_amount = total_approved`, `paid_by = actor.id`, `paid_at`, `payment_ref = utr ?? 'PAYROLL-YYYYMM'`) inside the same transaction.

---

## 10. Edge Cases & Failure Handling

| Edge Case | Handling |
| --- | --- |
| Employee in scope with no `salary_structures` row (`effective_from <= month_end`) | Flagged `MISSING_SALARY_STRUCTURE`; hard-blocks lock until HR adds a structure and recalculates |
| Leaver deactivated (`INACTIVE`) or soft-deleted (`deleted_at != null`) after working part of month | Included in run (`scope` uses `date_of_joining` / `date_of_exit` only) |
| Future joiner (`date_of_joining > month_end`) or exited prior month (`date_of_exit < month_start`) | Excluded from run |
| Negative `net_pay` | Flagged in pre-lock checks; **never** included in bank payout sheet (`net_pay > 0` filter) |
| Duplicate run creation for same `(year, month)` | DB unique index `(year, month)` → `409 CONFLICT` |
| Invalid IFSC / empty account no / `net_pay <= 0` at payout export | Listed in pre-export validation report; excluded from payout CSV (or blocks export if zero valid rows) |
| Double mark-paid race on same payroll item | `SELECT ... FOR UPDATE` → `[200, 409]` |
| Concurrent reimbursement manual mark-paid vs payroll lock | Row lock on `reimbursement_claims` → exactly one succeeds |
| BullMQ payslip PDF failure on 1 of N employees | Per-item retry (exponential backoff, e.g. 3 attempts); failed item recorded without corrupting other payslips; idempotent re-run endpoint or re-trigger safe via `UNIQUE(payroll_item_id)` |
| SMTP email failure when notifying payslip published | Logged; does **not** roll back `payslips` row or `PUBLISHED` state (same pattern as Phase 1 credential email delivery) |
| `BigInt` paise exceeding JS safe integer range | `toSafePaise()` throws `500` rather than silently truncating precision |
| Unresolved Phase 2–4 `paid_days_delta = 0` marker | Surfaced in pre-lock checks as hard blocker until HR enters real delta or dismisses with reason |

---

## 11. Sequential Implementation Steps (After Gates Clear)

> **PRE-IMPLEMENTATION GATES (BOTH REQUIRED):**
> 1. Project Owner records formal decision on **`OQ-12`** (Section 3).
> 2. Project Owner accepts **`docs/adr/ADR-0007-payslip-pdf-puppeteer.md`** (and confirms whether Android payslip PDF open/share uses an approved plugin or native Android Intent — no unapproved deps!).

1. **Step 1 — Shared Constants, Audit Actions, `docs/payroll-examples.md` & Migration `0007`:** update `packages/shared`, write exact worked examples, create forward-only `0007_phase6_payroll_indexes_and_deductions`, verify on clean ephemeral DB and `hrms_dev`.
2. **Step 2 — Salary Structures & Pure Payroll Calculation Engine (`apps/api/src/payroll/`):** `payroll-calc.util.ts` (`roundHalfUpDiv`, `computePaidDayUnits`, `prorateComponentPaise`, `computeItemTotals`, `computePostLockPaidDaysAmount` per approved `OQ-12`), `salary-structures.controller.ts` / service, full unit tests matching `docs/payroll-examples.md` to the exact paise.
3. **Step 3 — Payroll Runs, Adjustments, Pre-lock Checks & Atomic Lock:** run creation/recalculation, adjustments + `paidDaysDelta = 0` marker resolution, pre-lock checks, row-locked lock transaction with snapshots + optional reimbursement attachment.
4. **Step 4 — Bank Payout Exporter & Mark Paid:** `BankFormatAdapter` + `DefaultCsvBankFormatAdapter`, validation report, encrypted-to-memory decryption, S3 `PAYOUT_EXPORT` storage, guarded download endpoint, atomic mark-paid cascading to attached reimbursements, **`GET /files/:id/url` guard** for `PAYSLIP` & `PAYOUT_EXPORT`.
5. **Step 5 — Payslip PDF Worker & Self-Service API (`apps/api/src/payslip/`):** install approved Puppeteer package per `ADR-0007`, update `apps/api/Dockerfile` with Chromium + fonts, offline HTML template with escaping & request abort, BullMQ worker, `PS-YYYYMM-<employee_code>`, `MessageGateway` email + `NotificationsService`, `GET /payslips` & guarded `GET /payslips/:id/download`.
6. **Step 6 — Payroll Summary Report (`apps/api/src/reports/phase6-reports.controller.ts`):** `GET /reports/payroll/summary?month&year&department_id&format=json|csv|xlsx` (HR full, Admin aggregates only, `DRAFT` provisional, exact reconciliation with `payroll_items`).
7. **Step 7 — OpenAPI & Generated Clients (`packages/shared`):** export `openapi/openapi.json`, regenerate TS (`schema.d.ts`) and Dart (`hrms_api_client`).
8. **Step 8 — Web & Android UI:** Web `/salary-structures`, `/payroll`, `/payroll/[id]` wizard, `/reports/payroll`, `/payslips`, `AppShell`; Android `PayslipsScreen` + `ProfileScreen`/`HomeScreen` links + offline cache.
9. **Step 9 — Full Verification & Evidence (`docs/PROGRESS.md`):** unit tests, `phase6.e2e-spec.ts`, Phase 0–6 regression E2E (`7/7` suites), migration checks, negative RBAC/IDOR matrix, `pnpm lint` + `pnpm build` (Web/API), Flutter analyze/test/APK, Docker Compose rebuild with Chromium verification + live HTTP checks.

---

## 12. Test Strategy & Acceptance Criteria (Roadmap Section 12)

### Required Automated Tests
- **Unit (`phase6-payroll-calc.spec.ts`):** all worked examples from `docs/payroll-examples.md` to exact paise; `roundHalfUpDiv` ties & negatives; `HALF_DAY` + paid half-day leave = `1.0` cap; unpaid `LEAVE` = `0`; `HOLIDAY`/`WEEKOFF` precedence over punch; `PAID_DAYS_OUT_OF_RANGE`; `OQ-12` post-lock valuation; IFSC/bank payout validation; CSV formula neutralization; Indian number-to-words helper (for payslip PDF).
- **E2E (`phase6.e2e-spec.ts` against real Docker Postgres + Redis + MinIO + Mailpit):**
  - Salary structure versioning (never mutates prior effective row; duplicate `(user_id, effective_from)` → `409`).
  - Run creation & scope: mid-month joiner, deactivated/soft-deleted leaver included, future joiner excluded.
  - Pre-lock checks: missing salary structure, unresolved `missed_check_out`, pending leave, bank changed after run creation, unresolved `paidDaysDelta = 0` marker.
  - Lock immutability: `PATCH /payroll/items/:id` and `POST /payroll/adjustments` against locked run rejected (`409`).
  - Post-lock correction → adjustment carried into next `DRAFT` run per `OQ-12`; never edits locked run.
  - Payout export: excludes `net_pay <= 0` and `PAID` items; reports invalid IFSC/missing bank; sum of payout CSV amounts = sum of exported items' `net_pay`.
  - Reimbursement integration (`add_reimbursement_to_payroll = true`): concurrent lock vs manual mark-paid race (exactly one succeeds, never double-paid); marking payroll item paid marks linked reimbursement `PAID`.
  - Payslip PDF generation (real Puppeteer PDF magic bytes `%PDF-`), Mailpit email check, `GET /payslips/:id/download` signed URL ≤ 300s, IDOR (`403` for other employee & Admin).
  - `GET /files/:id/url` returns `403` for `PAYSLIP` and `PAYOUT_EXPORT`.
  - `GET /reports/payroll/summary`: reconciles to `payroll_items` to the paise; Admin sees aggregates only (no `items` / per-employee data); `DRAFT` run carries `isProvisional: true`; CSV/XLSX export writes `REPORT_EXPORTED`.
  - Negative RBAC across every Phase 6 endpoint for Employee, Manager, Admin.
- **Regression:** re-run all existing Phase 0–5 E2E suites (`phase0`–`phase5`), `@hrms/shared`, `@hrms/api`, `@hrms/web` tests, `flutter analyze`, `flutter test`, `flutter build apk --debug`, and Docker Compose health checks.

### Phase 6 Acceptance Criteria Checklist (Pass/Fail in `docs/PROGRESS.md`)
1. Worked examples in `docs/payroll-examples.md` (joiner mid-month, leaver, half-day leave + half-day attendance, unpaid leave, adjustment from a locked month) reproduce to the exact paise.
2. Sum of `net_pay` for exported items equals payout sheet `total_amount` to the paise.
3. Invalid bank details (IFSC, missing account) and `net_pay <= 0` are reported before export and excluded.
4. Locked/published runs cannot be edited or adjusted in place.
5. A reimbursement attached to payroll cannot also be marked paid manually (`409`), and becomes `PAID` when its payroll item is marked paid.
6. Employees see and download **only** their own payslips (signed URL ≤ 300s); `GET /files/:id/url` blocks `PAYSLIP` & `PAYOUT_EXPORT` (`403`).
7. **(v2.0)** Payroll summary totals equal stored `payroll_items` sums to the paise, and `net_pay = gross − total_deductions + reimbursements_added` holds for every item.
8. **(v2.0)** A leaver deactivated after their last working day is included in that month's run.
9. **(v2.0)** An Admin calling `GET /reports/payroll/summary` gets aggregates only and no per-employee data.
10. **(v2.0)** A `DRAFT` run's summary is labelled provisional.
11. Migrations verified on both clean ephemeral DB (`0001 → 0007`) and `hrms_dev`; CI (`lint`, `test`, `build`), Flutter, and Docker Compose green.

---

## 13. Open Questions & Pre-Implementation Decisions Needed

| ID | Gate Status | Summary |
| --- | --- | --- |
| **`OQ-12`** | **OPEN — BLOCKING Phase 6 start** | Confirm net-pay formula, missing salary structure handling, negative net-pay handling, and post-lock `PAID_DAYS` carry-forward valuation (**Option A** recommended). |
| **`ADR-0007`** | **PROPOSED — BLOCKING Step 5 (PDF install)** | Accept Puppeteer + Alpine Chromium (`puppeteer-core` vs `puppeteer`) and Dockerfile/security setup for payslip PDF rendering. |
| **Schema confirmation** | **Proposed with plan** | Confirm adding `pf_monthly`, `esi_monthly`, `pt_monthly` (`BIGINT DEFAULT 0`) on `salary_structures` for HR-entered statutory deductions (zero auto-slab logic). |
| **Android PDF viewer** | **Note before Step 8** | Decide whether to open signed payslip PDF URLs via native Android Intent (`MethodChannel`) or propose a tiny ADR for `url_launcher` (do not install without ADR). |
| `OQ-05` | OPEN (default applied) | Default: Admin sees payroll aggregates only (`GET /reports/payroll/summary`). |
| `OQ-11`, `OQ-18` | OPEN (production gates) | Retention/purge schedule & production office coordinates (not Phase 6 dev blockers). |
