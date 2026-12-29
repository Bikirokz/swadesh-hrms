# Phase 5 Implementation Plan — Reimbursements Management & Reports

**Status:** APPROVED — Project Owner Approval, 2026-12-22 (Executing Steps 1–7; `ADR-0006` pending separate acceptance before Android picker install)  
**Target Phase:** Phase 5 — Reimbursement Management (Weeks 10–11)  
**Governing Specification:** `HRMS_MVP_Master_Roadmap_v2.0.md` (Sections 0, 2, 2.1, 3, 4, 5, 7.4, 7.5, 7.6, 8, 8.1, 9, 10, 11, 12, 13, 15, 16, 17, 18, 19)  
**Accepted ADRs Respected:** `ADR-0001-monorepo-tooling.md`, `ADR-0002-security-crypto.md`, `ADR-0003-infra-adapters.md`, `ADR-0004-phase1-http-upload-csv.md`, `ADR-0005-xlsx-export-library.md`  
**Phase 4 Baseline:** OWNER ACCEPTED / CLOSED (2026-12-22; `0001`–`0005` applied; `5/5` E2E suites `27/27` PASS; unit `33/33` PASS; Flutter `10/10` PASS; Docker stack healthy)

---

## 1. Objective & Strict Scope Boundary

Phase 5 implements **Reimbursement Management** (draft claims, line items with mandatory bill uploads, duplicate-bill SHA-256 detection, `MANAGER → ADMIN` two-level approval via the **existing shared Approval Engine**, per-item approved-amount reduction with mandatory remark, single and bulk mark-paid by HR/Admin, immutable paid claims, guarded signed-URL bill viewing) plus the two **Phase 5 reports** (Category-wise expense report and Approved-vs-Paid summary with JSON/CSV/XLSX exports), across API, OpenAPI TS/Dart clients, Web, and Android.

**Money representation rule (Sections 9 & 15):** Every monetary amount is stored, computed, and returned in JSON as **integer paise** (`BigInt` in Prisma, serialized as JSON number/safe integer or string consistently — note Section 7.6/12 mandate *"all figures are integer paise in JSON and exact in CSV/XLSX"*), with `currency: 'INR'`, formatted on UI as `₹ 1,23,456.00`. Floats are **never** used for money.

### Strictly In Scope (Roadmap Section 12 — Phase 5)
1. **Reimbursement Module (`apps/api/src/reimbursement/`):**
   - Claim lifecycle: `DRAFT → SUBMITTED → MANAGER_APPROVED → APPROVED → PAID`, with `REJECTED` (at either approval step, comment mandatory) and `CANCELLED` (owner while `DRAFT` or pending).
   - Sequential claim numbering: **`RB-YYYYMM-####`** (company-local month, zero-padded 4-digit sequence, DB unique constraint `reimbursement_claims_claim_no_key`).
   - Draft creation (`POST /reimbursements`), item addition (`POST /reimbursements/:id/items`), optional item edit/delete while `DRAFT`, draft submission (`POST /reimbursements/:id/submit`).
   - Per-item bill upload reusing existing **`POST /api/v1/files`** with `purpose = REIMBURSEMENT_BILL` (JPG/PNG/PDF, magic-byte validation, ≤ 5 MB, virus-scan hook, SSE-S3 private bucket, SHA-256 persisted on `files.sha256`).
   - **Duplicate-bill guard:** Flags (does not silently block) when another non-deleted `reimbursement_items` row for the **same `user_id`** references a `files` record with the same `sha256`, exposed to approvers on claim detail & approval summary (`hasDuplicateBill: boolean`, `duplicateItems[]`).
   - **Per-item approved-amount reduction:** `PATCH /reimbursements/:id/items/:itemId/approve-amount` (callable only by the currently eligible pending approver — `MANAGER` on step 1, `ADMIN` on step 2; `0 <= approved_amount <= original_amount`; mandatory `approval_remark` whenever `approved_amount < original_amount`; recalculates `total_approved` inside a row-locked transaction). `original_amount` is **strictly immutable** after submission.
   - **Shared Approval Engine integration (`ApprovalEntityType.REIMBURSEMENT → [MANAGER, ADMIN]`):** Already configured in `apps/api/src/approvals/approvals.service.ts` line 60. Registers `ReimbursementApprovalHandler` in `onModuleInit()`.
     - `onStepAdvance`: moves `SUBMITTED → MANAGER_APPROVED`.
     - `onApprove`: ensures every item has `approvedAmount` (defaulting to `originalAmount`), recomputes `totalApproved`, moves status → `APPROVED`.
     - `onReject`: moves status → `REJECTED`.
     - `getSummaries`: returns `{ claimNo, fromDate, toDate, totalOriginal, totalApproved, status, hasDuplicateBill }` — **never** exposes bill images, storage keys, or signed URLs in overview/history.
   - **Guarded bill viewing:** `GET /reimbursements/:id/items/:itemId/bill-url?disposition=inline|attachment` (owner, direct-report Manager / assigned approver, `HR`, `ADMIN`; returns short-lived signed URL ≤ 300s; does **not** weaken generic `/files/:id/url`!).
   - **Mark paid (single & bulk, HR/Admin only):** `POST /reimbursements/:id/mark-paid` and `POST /reimbursements/mark-paid-bulk` with row-level `SELECT ... FOR UPDATE`, mandatory `payment_ref`, optional `paid_at` (defaults to server UTC now).
     - Allowed **only** when `status === APPROVED` AND **`payroll_item_id IS NULL`** (if already attached to a payroll run → **`409 CONFLICT`**, enforcing *"paid exactly once"*!).
     - Sets `status = PAID`, `paid_amount = total_approved`, `paid_by = actor.id`, `paid_at`, `payment_ref`.
     - **Paid claims are strictly immutable** (cannot edit items, reduce amounts, cancel, reject, or re-mark paid).
2. **Phase 5 Reports (inside existing `apps/api/src/reports/`, reusing `ReportExporterService`):**
   - **`GET /reports/reimbursements/by-category`** (`HR`, `ADMIN` only; `403` for Employee/Manager):
     - Filters: `from`, `to`, `department_id`, `user_id`, `format=json|csv|xlsx`.
     - Inclusion rule (Section 7.6): claims whose **submission date** (`approvals.created_at`, mapped to company-local calendar date) falls in `[from, to]` AND `status IN ('SUBMITTED', 'MANAGER_APPROVED', 'APPROVED', 'PAID')`. **`DRAFT`, `REJECTED`, `CANCELLED` never appear.**
     - Per `category`: `itemCount`, `totalOriginalPaise`, `totalApprovedPaise` (integer paise in JSON; exact formatted rupee/paise columns in CSV/XLSX).
   - **`GET /reports/reimbursements/approved-vs-paid`** (`HR`, `ADMIN` only; `403` for Employee/Manager):
     - Over the same included claim set: `submittedCount`, `totalOriginalPaise`, `approvedCount` (`APPROVED` + `PAID`), `totalApprovedPaise`, `paidAmountPaise`, `approvedUnpaidPaise` (`totalApproved - paidAmount`), `awaitingApprovalPaise` (`SUBMITTED` + `MANAGER_APPROVED` `total_original`), plus **payment route breakdown** (`manual` when `payroll_item_id IS NULL`, `payroll` when `payroll_item_id IS NOT NULL`, never double-counted!).
3. **Audit Actions (`packages/shared/src/constants/index.ts`) & Notifications:**
   - Add `REIMBURSEMENT_*` audit actions (Section 5.4); approval lifecycle events continue emitting `entity_type = 'APPROVAL'` via `ApprovalsService`.
   - Reuse `NotificationsService` (`NoopDevPushGateway`; no Firebase deps).
4. **OpenAPI & Generated Clients (`packages/shared`):**
   - Export `openapi/openapi.json`, regenerate TS (`schema.d.ts`) and Dart (`hrms_api_client` via `build_runner`).
5. **Web & Android UI (Section 11):**
   - **Web (`apps/web`):** `/reimbursements` (My Claims, Create Draft wizard with bill upload, Claim Detail with `ApprovalTimeline` + submitted vs approved amounts + bill viewer + cancel), `/reimbursements/payouts` (HR/Admin approved queue with single/bulk mark-paid modal), `/reports/reimbursements` (By Category & Approved vs Paid tabs with CSV/XLSX downloads via `apiFetchBlob`), `AppShell` nav links, and `REIMBURSEMENT` summary + amount-reduction panel in `/approvals`.
   - **Android (`apps/mobile`):** Expand *Requests* tab (`Corrections | Week-off | Claims`) with `ReimbursementsScreen` (list with status chips, create flow = date range → add items with JPG/PNG/PDF bill → review total → submit, detail screen with `ApprovalTimeline`, duplicate-bill badge, and submitted vs approved amounts) and add `'REIMBURSEMENT'` filter chip + bill preview/amount-reduction link in `ApprovalsScreen`.

### Strictly Out of Scope for Phase 5 (Deferred to Phases 6–7 / Sections 15–16)
- Payroll lock automatically attaching `APPROVED` reimbursements when `add_reimbursement_to_payroll = true` → **Phase 6** (Phase 5 respects `payroll_item_id IS NOT NULL` by returning `409` on manual mark-paid and reporting route `"payroll"`).
- Bulk bank payout CSV file for reimbursements → **Out of scope (Section 16)**.
- Reimbursement detail report (`/reports/reimbursements`) & HR dashboard tile 12 → **Phase 7**.
- Category spend caps / per-diem policy engines / OCR receipt scanning → **Out of scope (no limits in Roadmap beyond 5 MB bill cap and 5 default categories)**.
- Live Firebase Cloud Messaging → **Not authorised**.

---

## 2. Dependencies & Reusable Infrastructure

| Existing Asset | Status | How Phase 5 Reuses It |
| --- | --- | --- |
| `schema.prisma` (`ReimbursementClaim`, `ReimbursementItem`, `ReimbursementStatus`, `FileObject`) | Exists (Phase 0) | All columns (`total_original`, `total_approved`, `paid_amount`, `payroll_item_id`, `paid_by`, `paid_at`, `payment_ref`, `original_amount`, `approved_amount`, `approval_remark`, `bill_file_id`) and `files(owner_id, sha256)` **already exist**! |
| `ApprovalsService` (`apps/api/src/approvals/`) | Complete (Phase 3) | `ApprovalEntityType.REIMBURSEMENT: [MANAGER, ADMIN]` is **already configured** (line 60); Phase 5 registers `ReimbursementApprovalHandler`. |
| `FilesController` (`POST /api/v1/files`) & `S3StorageService` | Complete (Phase 1) | Reused unchanged for `REIMBURSEMENT_BILL` upload (magic bytes, 5 MB cap, virus-scan hook, SSE-S3 private bucket, SHA-256). |
| `ReportExporterService` (`apps/api/src/reports/`) | Complete (Phase 2) | Reused unchanged for CSV (UTF-8 BOM, formula neutralisation) and streaming XLSX (`exceljs`, 50k cap). |
| `NotificationsService` & `AuditService` | Complete (Phase 1–3) | Reused unchanged (`NoopDevPushGateway`). |
| `AgeingChip` & `ApprovalTimeline` (Web & Android) | Complete (Phase 3) | Reused directly across claim details, `/reimbursements`, `/approvals`, and Android. |

### Dependency Governance Gate (Section 18.5 — ADR Required Before Installing!)
- **API & Web:** **Zero new dependencies required.**
- **Android (`apps/mobile/pubspec.yaml`):** Currently has **no** camera/gallery/PDF picker package (`flutter_riverpod`, `dio`, `geolocator`, `flutter_secure_storage`, `go_router`, `hrms_api_client` only). To deliver native Android camera/gallery bill capture and PDF selection per Section 11, propose a small **`ADR-0006-mobile-file-capture.md`** covering **`image_picker`** (camera/gallery JPG/PNG) and **`file_picker`** (PDF/image selection) **before installation** — awaiting Project Owner decision (see Section 8).

---

## 3. Unresolved Decisions & Owner Input Required

| Item | Question / Impact | Proposed Default | Genuine Blocker? |
| --- | --- | --- | --- |
| **Android file capture ADR (`ADR-0006`)** | Approve installing `image_picker` + `file_picker` in `apps/mobile` for native camera/gallery/PDF receipt upload? | Prepare `ADR-0006-mobile-file-capture.md` after plan approval and wait for acceptance before `flutter pub add`. | **Decision gate for Android upload UI** (does not block API/Web) |
| **Per-category spend caps / policy limits** | Roadmap Section 13 specifies **5 categories** (`Travel`, `Food`, `Accommodation`, `Fuel`, `Other`) and **5 MB max bill size**, with **no** monetary caps. Confirm no category spend limits in MVP? | No category monetary caps in MVP; approvers may reduce `approved_amount` with mandatory `approval_remark`. | No (follows roadmap) |
| **Claim number sequence concurrency** | Sequential `RB-YYYYMM-####` per company-local month. Use a DB-backed atomic counter or locked `MAX` lookup? | Atomic `INSERT ... ON CONFLICT` / advisory lock or retry-on-`P2002` inside transaction using `YYYYMM` prefix; guarantees unique `claim_no` under concurrency without schema redesign. | No (implementation detail) |
| **OQ-11** & **OQ-18** | Document/bill retention & production coordinates. | Remain `OPEN` prior to production launch (soft-delete only). | Production only |

---

## 4. Database Changes & Forward-Only Migration Strategy

All reimbursement tables (`reimbursement_claims`, `reimbursement_items`), `ReimbursementStatus` enum, `reimbursement_claims_claim_no_key` unique index, `reimbursement_claims_user_id_status_idx`, `payroll_item_id` FK, and `files(owner_id, sha256)` index **already exist in `0001_init`**.

Phase 5 adds **one small, additive, forward-only migration** (`0006_phase5_reimbursement_indexes`):
1. `CREATE INDEX "reimbursement_items_claim_id_idx" ON "reimbursement_items"("claim_id") WHERE "deleted_at" IS NULL;` — fast item aggregation & duplicate-bill lookup.
2. `CREATE INDEX "reimbursement_items_bill_file_id_idx" ON "reimbursement_items"("bill_file_id") WHERE "deleted_at" IS NULL;` — fast bill-to-claim ownership check for signed URLs & duplicate detection.
3. `CREATE INDEX "reimbursement_claims_status_paid_idx" ON "reimbursement_claims"("status", "payroll_item_id") WHERE "deleted_at" IS NULL;` — fast approved/unpaid payout queue & payroll integration.
4. **Never edit** migrations `0001`–`0005`.
5. Verified on both `hrms_dev` and a clean ephemeral DB (`0001 → 0002 → 0003 → 0004 → 0005 → 0006`).

*(Note: `BigInt` paise values are stored exactly in PostgreSQL `BIGINT`; JSON responses convert safely with `Number(bigInt)` — documented max safe integer ~`₹90,000 crore` — zero floating-point arithmetic anywhere.)*

---

## 5. Backend API Surface, Workflow & Contracts (`/api/v1`)

All constructors use explicit `@Inject(...)` and all Swagger decorators use explicit `type:` / `@ApiBody(...)` / `@ApiParam(...)` for `tsx` compatibility.

### 5.1 Complete Phase 5 Endpoint Table

| Endpoint | Roles | Key Rules |
| --- | --- | --- |
| `POST /reimbursements` | Any active | Creates `DRAFT` claim (`from_date <= to_date`, within employment/valid dates, generates unique `RB-YYYYMM-####`, `totalOriginal = 0`). |
| `GET /reimbursements` | Any active | Own claims by default; `MANAGER` may pass `?scope=team` (direct reports only); `HR`/`ADMIN` may pass `?scope=all` with filters (`status`, `user_id`, `department_id`, `from`, `to`, `payment_route`). Includes `currentApprover`, `pendingLabel`, `ageing`, `hasDuplicateBill`. |
| `GET /reimbursements/:id` | Owner, direct Manager / eligible approver, `HR`, `ADMIN` | Full claim + `items[]` (with `duplicateBillFlag`, `originalAmount`, `approvedAmount`, `approvalRemark`, bill metadata — **no raw storageKey**), `approvalId`, `ageing`, `paymentRoute`. `403` otherwise. |
| `POST /reimbursements/:id/items` | Owner | Only while `DRAFT` (`409` otherwise). Validates `expense_date` inside `[from_date, to_date]`, `category` in `['Travel','Food','Accommodation','Fuel','Other']`, `original_amount > 0` integer paise, `bill_file_id` owned by caller with `purpose = REIMBURSEMENT_BILL`. Recomputes `total_original`. Returns duplicate-bill warning metadata. |
| `DELETE /reimbursements/:id/items/:itemId` | Owner | Only while `DRAFT` (`409` otherwise). Soft-deletes item and recomputes `total_original`. |
| `POST /reimbursements/:id/submit` | Owner | Only while `DRAFT` with `>= 1` active item (`422` if empty). Sets `total_approved = total_original`, defaults item `approved_amount = original_amount`, creates `Approval` (`REIMBURSEMENT`: `MANAGER → ADMIN`; Admin requester routes step 2 to `HR`; Manager skipped if no manager), sets `status = SUBMITTED`. |
| `PATCH /reimbursements/:id/items/:itemId/approve-amount` | Current eligible pending approver (`MANAGER` step 1 / `ADMIN` step 2 / `HR` if Admin self-request) | Row-locked. Only while `SUBMITTED` or `MANAGER_APPROVED` (`409` otherwise). Never requester (`403`). `0 <= approved_amount <= original_amount`; mandatory `approval_remark` if `< original_amount`. `original_amount` **never** changes. Recomputes `total_approved`. |
| `POST /reimbursements/:id/cancel` | Owner | Only while `DRAFT`, `SUBMITTED`, or `MANAGER_APPROVED` (`409` once `APPROVED`/`PAID`/`REJECTED`). Locks row, sets `CANCELLED`, cancels approval if submitted. |
| `GET /reimbursements/:id/items/:itemId/bill-url` | Owner, eligible/direct Manager approver, `HR`, `ADMIN` | Guarded bill access returning short-lived signed URL (`<= 300s`, `?disposition=inline|attachment`). **Does not weaken generic `/files/:id/url`.** Audit-logs `REIMBURSEMENT_BILL_ACCESSED`. |
| `POST /reimbursements/:id/mark-paid` | `HR`, `ADMIN` | Row-locked (`SELECT ... FOR UPDATE`). Mandatory `payment_ref`. Requires `status === APPROVED` AND **`payroll_item_id IS NULL`** (else `409 CONFLICT`). Sets `PAID`, `paid_amount = total_approved`, `paid_by`, `paid_at`, `payment_ref`. |
| `POST /reimbursements/mark-paid-bulk` | `HR`, `ADMIN` | Body `{ claim_ids: string[], payment_ref: string, paid_at?: string }`. Locks all claims in sorted `id ASC` order (deadlock-free!). Atomic transaction: rejects entire batch (`409`) if any claim is not `APPROVED` or already has `payroll_item_id !== null` (or returns per-claim error details). |
| `GET /reports/reimbursements/by-category` | `HR`, `ADMIN` | Filters `from`, `to`, `department_id`, `user_id`, `format=json|csv|xlsx`. Submission date (`approvals.created_at` in company TZ) in range; excludes `DRAFT`/`REJECTED`/`CANCELLED`. Integer paise in JSON. |
| `GET /reports/reimbursements/approved-vs-paid` | `HR`, `ADMIN` | Same included claim set. Totals: submitted, approved, paid, approved-unpaid, awaiting approval, split by `paymentRoute` (`manual` / `payroll`). Integer paise in JSON. |

*(Approval decisions use existing `POST /approvals/:id/approve`, `POST /approvals/:id/reject`, `POST /approvals/:id/reassign`, `GET /approvals/pending`, `GET /approvals/overview`, `GET /approvals/unassigned`, and `GET /approvals/:id` unchanged.)*

### 5.2 Key Validation & Invariants
1. **Immutability:** `original_amount` cannot be modified after `DRAFT`; `PAID` claims reject every mutating call with `409 CONFLICT`.
2. **Paid exactly once:** Manual mark-paid checks `status === APPROVED && payroll_item_id === null` under `SELECT ... FOR UPDATE`; concurrent double mark-paid results in `[200, 409]`.
3. **Duplicate-bill SHA-256 guard:** Queries non-deleted `reimbursement_items` joined to `files` where `claim.user_id === ownerId && file.sha256 === itemSha256 && item.id !== currentItemId`. Flags cleanly on both claim detail and approver screens (never hides duplicates across claims!).
4. **No self-approval:** Enforced by `ApprovalsService` (Admin requester's step 2 routes to `HR`; Manager step skipped if requester has no manager; zero eligible approvers stays `UNASSIGNED` / `NO_ELIGIBLE_USER`, never auto-approved).
5. **Re-approval reduction check:** `total_approved` is always recomputed server-side from `SUM(COALESCE(approved_amount, original_amount))` of active items.
6. **File security:** Reuses `POST /api/v1/files` (`purpose = REIMBURSEMENT_BILL`, magic-byte check JPG/PNG/PDF, ≤ 5 MB, SSE-S3 private bucket, virus-scan hook). Bill download is restricted strictly through `GET /reimbursements/:id/items/:itemId/bill-url` with signed URL TTL ≤ 300s.

### 5.3 Exact Category List (Section 13 Default)
`Travel`, `Food`, `Accommodation`, `Fuel`, `Other` (shared constant `REIMBURSEMENT_CATEGORIES` in `packages/shared/src/constants/index.ts`).

### 5.4 New Audit Actions (`packages/shared/src/constants/index.ts`)
- `REIMBURSEMENT_DRAFT_CREATED`
- `REIMBURSEMENT_ITEM_ADDED`
- `REIMBURSEMENT_ITEM_REMOVED`
- `REIMBURSEMENT_SUBMITTED`
- `REIMBURSEMENT_ITEM_AMOUNT_UPDATED`
- `REIMBURSEMENT_MANAGER_APPROVED`
- `REIMBURSEMENT_APPROVED`
- `REIMBURSEMENT_REJECTED`
- `REIMBURSEMENT_CANCELLED`
- `REIMBURSEMENT_PAID`
- `REIMBURSEMENT_BILL_ACCESSED`

---

## 6. Web & Android UI Requirements (Section 11)

Uses exact Section 11 design tokens (`#1F4EA3`, `#16A394` Paid = teal, `#2E7D32`, `#ED8B00`, `#C62828`, `#F6F8FB`, `#FFFFFF`, `#1B2430`, `#5E6B7A`, `#E1E6EE`), `₹ 1,23,456.00` formatting (new shared `formatInrPaise(paise)` helper), `DD MMM YYYY`, ≥48 dp touch targets, loading skeletons, empty states, error-retry banners, and inline validation.

- **Web (`apps/web`):**
  - `/reimbursements` — *My Claims* list with status chips (`DRAFT`, `SUBMITTED`, `MANAGER_APPROVED`, `APPROVED`, `REJECTED`, `PAID` teal, `CANCELLED`), `AgeingChip`, create-draft form, inline add-item with bill upload (`POST /files`), duplicate-bill warning badge, submit/cancel actions, and claim detail view with `ApprovalTimeline`, submitted vs approved columns, and signed-URL bill preview.
  - `/reimbursements/payouts` (`HR`, `ADMIN`) — *Approved & Unpaid* queue (`payroll_item_id IS NULL`), multi-select checkboxes, single & bulk mark-paid modal with mandatory `payment_ref`.
  - `/reports/reimbursements` (`HR`, `ADMIN`) — *By Category* & *Approved vs Paid* tabs with date-range/department/employee filters and `apiFetchBlob` CSV/XLSX downloads.
  - Update `AppShell` navigation and add `REIMBURSEMENT` summary + approved-amount editor on `/approvals`.
- **Android (`apps/mobile`):**
  - Extend `RequestsHubScreen` segmented toggle to **`Corrections | Week-off | Claims`** (preserving exact 5/6-tab bottom nav).
  - New `ReimbursementsScreen` + create flow (`date range → add items with camera/gallery/PDF bill → review total → submit`) and claim detail view (`ApprovalTimeline`, duplicate-bill badge, submitted vs approved amounts, signed-URL bill view). *(Camera/gallery/PDF picker depends on `ADR-0006` approval.)*
  - Add `'REIMBURSEMENT'` filter chip and submitted/approved summary in `ApprovalsScreen`.

---

## 7. Security, Privacy, RBAC & IDOR Protections

- Every route requires `JwtAuthGuard` + explicit `@Roles(...)` + ownership/reporting-line verification.
- **Negative RBAC (Section 2.1):** Employee & Manager receive `403` on `/reports/reimbursements/by-category`, `/reports/reimbursements/approved-vs-paid`, `/reimbursements/:id/mark-paid`, `/reimbursements/mark-paid-bulk`, and `?scope=all`.
- **IDOR checks:** Cross-user access to `GET /reimbursements/:id`, `POST /reimbursements/:id/items`, `POST /reimbursements/:id/submit`, `POST /reimbursements/:id/cancel`, and `GET /reimbursements/:id/items/:itemId/bill-url` returns `403`/`404`. Manager cannot view or approve non-direct-report claims or bills.
- **Bill privacy:** `GET /approvals/overview` and `GET /approvals/:id` **never** expose bill URLs, storage keys, or raw bill images.
- **CSV/XLSX export security:** Reuses `ReportExporterService` (UTF-8 BOM, formula neutralisation, plain strings, 50k cap, `REPORT_EXPORTED` audit).

---

## 8. Test Scenarios & Phase 5 Acceptance Criteria (Roadmap Section 12)

Phase 5 is complete **only** when every criterion below passes with recorded evidence in `docs/PROGRESS.md`:
1. **Full lifecycle on API, Web & Android:** `DRAFT → SUBMITTED → MANAGER_APPROVED → APPROVED → PAID` works end-to-end with unique `RB-YYYYMM-####` claim numbers and exact integer-paise arithmetic.
2. **Immutability & reduction rules:** `original_amount` never changes after submission; reducing `approved_amount` without `approval_remark` returns `400`; `approved_amount > original_amount` returns `400`; `total_approved` equals exact item sum; `PAID` claims reject any mutation (`409`).
3. **Paid exactly once & concurrency:** Manual mark-paid works for HR and Admin (single & bulk), rejects Employee/Manager (`403`), rejects `payroll_item_id IS NOT NULL` (`409`), and concurrent double mark-paid returns `[200, 409]`.
4. **Bill upload security & signed-URL viewing:** Reuses `POST /files` (`REIMBURSEMENT_BILL`, magic-byte check, >5 MB → `413`); duplicate SHA-256 for same user sets `hasDuplicateBill = true`; owner, direct Manager, HR, and Admin obtain signed URL ≤ 300s via `/reimbursements/:id/items/:itemId/bill-url`; unrelated user gets `403`.
5. **Self-approval & shared Approval Engine:** Admin requester's step 2 routes to `HR` (`"Pending with HR"`); non-report Manager gets `403`; pending claims appear in `GET /approvals/overview` with age and **no** bill URLs/images; `GET /approvals/:id` shows audit-derived history.
6. **[v2.0] Reports reconciliation & export security:**
   - `by-category`: sum of per-category `approved_amount` equals sum of `total_approved` of included claims; `DRAFT`, `REJECTED`, and `CANCELLED` never appear.
   - `approved-vs-paid`: `paid_amount` matches sum of `paid_amount`; a claim with `payroll_item_id` shows route `"payroll"` and is never double-counted.
   - All figures are **integer paise** in JSON and exact in CSV/XLSX; formula injection neutralised; `REPORT_EXPORTED` audited.
7. **Full regression & verification:**
   - Unit tests (`phase5-reimbursement.spec.ts`): paise formatting/summing, category validation, reduction remark rules, claim-no formatting, report reconciliation math.
   - E2E tests (`phase5.e2e-spec.ts` on real Docker Postgres + Redis + MinIO): all criteria 1–6 including real MinIO bill upload + signed URL + duplicate-bill SHA-256 + concurrent mark-paid `[200, 409]` + negative RBAC/IDOR + report reconciliation.
   - All regression suites `phase0`–`phase5` green; migration `0006` verified on clean DB and `hrms_dev`; OpenAPI + TS/Dart clients regenerated; `pnpm lint`, `pnpm test`, `pnpm --filter @hrms/web test`, `pnpm build`, `flutter analyze`, `flutter test`, `flutter build apk --debug`, Docker rebuild (`api` + `web`), and live HTTP checks all green.

---

## 9. Sequential Implementation Steps (Post-Approval)

1. **Step 1 — Dependency Gate (`ADR-0006`) + Constants + Migration `0006`:** Prepare & obtain Project Owner acceptance of `ADR-0006-mobile-file-capture.md` (`image_picker`, `file_picker` for Android only); add `REIMBURSEMENT_CATEGORIES` and `REIMBURSEMENT_*` `AUDIT_ACTIONS` to `packages/shared`; create & verify forward-only `0006_phase5_reimbursement_indexes`.
2. **Step 2 — Reimbursement Backend (`apps/api/src/reimbursement/`):** Implement `reimbursement.util.ts`, DTOs, `ReimbursementService` (draft/items/submit/reduce/cancel/bill-url/mark-paid/bulk + duplicate-bill SHA-256 + `ReimbursementApprovalHandler`), `ReimbursementController`, `ReimbursementModule`; wire into `AppModule`.
3. **Step 3 — Phase 5 Reports (`apps/api/src/reports/`):** Implement `GET /reports/reimbursements/by-category` and `GET /reports/reimbursements/approved-vs-paid` using `ReportExporterService`.
4. **Step 4 — OpenAPI & Client Regeneration:** Export `openapi.json`, regenerate TS (`schema.d.ts`) and Dart (`hrms_api_client`, `build_runner`).
5. **Step 5 — Web UI (`apps/web`):** Build `/reimbursements`, `/reimbursements/payouts`, `/reports/reimbursements`, `AppShell` links, and `/approvals` summary + approved-amount editor.
6. **Step 6 — Android UI (`apps/mobile`):** Build `ReimbursementsScreen` + create/detail flow (with camera/gallery/PDF picker post-`ADR-0006`), extend `RequestsHubScreen` (`Corrections | Week-off | Claims`), and add `'REIMBURSEMENT'` filter chip in `ApprovalsScreen`.
7. **Step 7 — Full Verification & Evidence:** Run unit, concurrency, MinIO bill, RBAC/IDOR, report reconciliation, Phase 0–5 E2E regression, clean + existing DB migration, builds, Flutter analyze/test/APK, Docker rebuild, and live smoke checks; record evidence in `docs/PROGRESS.md`.
