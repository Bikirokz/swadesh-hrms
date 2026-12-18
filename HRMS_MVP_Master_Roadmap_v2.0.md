# HRMS App – Master Roadmap, Architecture & Design Rules (v2.0 MVP)

*Single source of truth for any AI agent or developer building the HRMS. Read fully before writing code. If this file conflicts with your assumptions, this file wins. If two sections of this file conflict, Section 15 wins, then the more specific section (5, 6, 7, 8) over any summary. Scope questions are decided by Section 17; process questions by Section 18.*

| | |
| --- | --- |
| Version | 2.0 (supersedes v1.1) |
| Date | 18 December 2026 |
| Status | Final – approved baseline for development |
| Companion file | `HRMS_MVP_Change_Log_v2.0.md` (what changed from v1.1) |
| Product type | MVP: reliable, secure, commercially usable. Not an enterprise HRMS. |

**Reading guide.** Section numbers 0–16 are unchanged from v1.1, so existing references stay valid. New material sits in subsections 6.1–6.4, 7.6 and 8.1, and in new Sections 17 (MVP scope), 18 (development governance), 19 (open questions) and Appendix A (consistency review). Text marked **[v2.0]** is new or changed; unmarked text is carried over from v1.1.

## 0. How an AI agent must use this document

1. Build in the phase order of Section 12. Do not start a phase until the previous phase's acceptance criteria pass.
2. Never invent business rules. Anything not specified goes into `docs/OPEN_QUESTIONS.md` and the default in Section 13 (or the default stated in Section 19) is used.
3. All approval logic, balances, attendance validation, payroll math and report calculations live **on the server**. Clients only display and submit.
4. Every feature ships with: migration, API, validation, unit tests, UI (Android and web, except HR/Admin consoles which are web-only), and an audit log entry.
5. Every tunable number lives in `settings` (keys in Section 13). Never hard-code thresholds, organization names or organization-specific text.
6. Keep a running `docs/PROGRESS.md` (phase, done items, known gaps).
7. **[v2.0]** Follow the mandatory phase procedure in Section 18. A phase is complete only when every acceptance criterion passes, not when code is written.
8. **[v2.0]** Stay inside the scope of Section 17. Anything on the excluded list in Section 16 is not built, not stubbed and not "prepared for" beyond what this document states.

## 1. Product summary

A Human Resource Management System with an **Android app (primary)** and a **web app** sharing one backend. Employees sign in with **Employee Code + Password**.

**Modules:** Authentication and user administration (including employee profiles, onboarding, CSV import and employee documents); Attendance with mandatory location verification and corrections; Leave with balance and two-level approval; Week-off requests with HR approval; Payroll payout sheet for bank bulk upload; Payslips; Reimbursements with two-level approval and payment marking; Shared approval engine; Reports (including the HR dashboard).

**[v2.0] Product boundary.** This is an MVP for a single company. The goal is a reliable, secure, commercially usable HRMS that a small team can build and maintain. It is not an enterprise HRMS: see Section 17 for what is in and out.

## 2. Roles and permissions

| Role | Capabilities |
| --- | --- |
| Employee | Mark attendance, view own weekly/monthly attendance, request attendance correction, apply leave, view balance, request week-off, download own payslips, submit reimbursements, change/reset own password. **[v2.0]** View own profile; edit own emergency contact |
| Manager | Everything an Employee can, plus approve/reject Leave, Reimbursement and Attendance corrections (level 1) of direct reports, view team attendance. **[v2.0]** View basic profile of direct reports; see approval age on own queue; view leave calendar and attendance/leave summaries for direct reports |
| HR | Final approval of Leave and Attendance corrections, approve/reject Week-off, directly correct attendance (reason mandatory), manage leave types/balances/holidays, edit salary structures and bank details, run payroll, generate bank payout sheet, publish payslips, mark reimbursements paid, view all attendance. **[v2.0]** View all employee profiles (read-only, Section 6.1); upload/view/download/edit/delete employee documents; view approvals overview; HR dashboard and all reports; leave calendar for all employees |
| Admin | Create/modify/deactivate/delete users, reset any password, assign roles/managers/locations, final approval of Reimbursement (level 2), mark reimbursement paid, reassign stuck approvals, edit bank details, system settings, audit logs. **[v2.0]** Edit employee profiles including joining/exit information; activate/deactivate; CSV import; upload/view/download/edit/delete employee documents; HR dashboard and reports; approvals overview and Unassigned queue |

Rules: one user has exactly one primary role. A **Manager is any user who is someone's `manager_id`**, whatever that user's role (an HR or Admin user may have direct reports). Every user is also an employee. Approver resolution and the self-approval rule are in Section 8. Authorization is checked server-side per endpoint using role plus ownership/reporting-line checks.

### 2.1 Permission matrix for v2.0 capabilities **[v2.0]**

Y = allowed, – = not allowed, T = direct reports only, A = aggregates only. Every row is enforced server-side and covered by a negative test (Section 18).

| Capability | Employee | Manager | HR | Admin |
| --- | --- | --- | --- | --- |
| View own profile (`GET /me`) | Y | Y | Y | Y |
| Edit own emergency contact (`PATCH /me/profile`) | Y | Y | Y | Y |
| View basic profile of a direct report | – | T | Y | Y |
| View any employee's full profile (bank account masked to last 4) | – | – | Y | Y |
| Create/edit profile, joining/exit info, manager, department | – | – | – | Y |
| Activate / deactivate user | – | – | – | Y |
| CSV bulk import | – | – | – | Y |
| Employee documents: list, view, download | – | – | Y | Y |
| Employee documents: upload, edit metadata, delete | – | – | Y | Y |
| HR dashboard | – | – | Y | Y |
| Attendance reports (monthly, department-wise, regularisation) | – | T | Y | Y |
| Leave calendar and utilisation | – | T | Y | Y |
| Reimbursement reports | – | – | Y | Y |
| Payroll summary reports and dashboard payroll tile | – | – | Y | A |
| Per-employee payroll data (v1.1 rules unchanged) | own payslip | – | Y | – |
| Approvals overview (read-only for steps not assigned to the viewer) | – | – | Y | Y |
| Unassigned approvals queue and reassign | – | – | – | Y |
| Export a report (CSV/XLSX) | – | T | Y | Y |

Open points behind this matrix (HR profile editing, employee self-view of documents, Admin access to payroll aggregates) are listed in Section 19 with the default applied.

## 3. Technology stack (fixed – do not substitute)

| Layer | Choice |
| --- | --- |
| Android app | Flutter (Dart), Material 3, Riverpod state management, `dio` HTTP, `geolocator`, `flutter_secure_storage`, `go_router` |
| Web app | Next.js (App Router, TypeScript), Tailwind CSS, TanStack Query, React Hook Form + Zod |
| Backend API | NestJS (TypeScript), REST + OpenAPI (Swagger), class-validator |
| Database | PostgreSQL 15+, Prisma ORM with migrations |
| File storage | S3-compatible object storage (bills, payslip PDFs); private bucket, signed URLs |
| Cache/queue | Redis + BullMQ (payslip PDF generation, payout sheet export, notifications, nightly jobs) |
| Auth | JWT access (15 min) + rotating refresh token (30 days) with reuse detection, argon2id password hashing |
| Push | Firebase Cloud Messaging |
| Email/SMS | A `MessageGateway` adapter: SMTP or SES for email; an India DLT-registered SMS provider for OTP/credentials; console/Mailpit in local dev |
| PDF | Server-side HTML-to-PDF (Puppeteer) for payslips |
| CI | GitHub Actions: lint, test, build; Docker Compose for local dev |

Monorepo layout:

```
hrms/
  apps/api/        # NestJS
  apps/web/        # Next.js
  apps/mobile/     # Flutter
  packages/shared/ # OpenAPI spec, enums, constants, design tokens
  docs/            # PROGRESS.md, OPEN_QUESTIONS.md, ADRs
  docker-compose.yml
```

**[v2.0] Stack note.** No technology is added or substituted. The private bucket must have no public access and server-side encryption at rest enabled. XLSX export (already required by v1.1 Reports) needs one server-side XLSX library; it is chosen in an ADR during Phase 2, reviewed by the project owner before installation (Section 18.5).

## 4. Architecture

- Modular monolith. NestJS modules: `auth`, `users`, `org` (locations, departments), `attendance`, `leave`, `weekoff`, `payroll`, `payslip`, `reimbursement`, `files`, `notifications`, `audit`, `reports`, plus `approvals` (the shared engine below). **[v2.0]** Employee documents live inside `users` (sub-module `users/documents`) and store files through `files`; the HR dashboard lives inside `reports`. No new top-level module is introduced.
- Single `approval` engine reused by Leave, Week-off, Reimbursement and Attendance corrections (Section 8).
- Clients talk only to `/api/v1`. The OpenAPI spec is generated from the backend and the web/mobile API clients are generated from it.
- Time: store all timestamps in UTC. The company time zone (default `Asia/Kolkata`) determines attendance dates, payroll month boundaries, leave/week-off dates, nightly job cutoffs and display. V1 uses one company time zone for all employees. Overnight shifts are out of scope: check-in and check-out must fall on the same company-local calendar date.
- Soft delete everywhere (`deleted_at`; `audit_logs` is append-only and exempt); Admin 'delete user' = deactivate + soft delete, history is retained for payroll and audit.
- Every state-changing action writes to `audit_logs` (actor, action, entity, before/after JSON, IP, device).
- Concurrency: leave balance changes, approval decisions, payroll lock and reimbursement payment run in DB transactions with row locks (`SELECT … FOR UPDATE`). Unique constraints back every 'only one' rule. An entity's status and its approval's status change in the same transaction.

## 5. Data model (PostgreSQL)

All tables have `id (uuid)`, `created_at`, `updated_at`, `deleted_at` unless noted.

**Org and users**

- `locations(name, latitude, longitude, radius_m default 100, is_active)`
- `departments(name)`
- `users(employee_code UNIQUE, name, email, phone, password_hash, role ENUM[EMPLOYEE,MANAGER,HR,ADMIN], manager_id FK users, department_id, designation nullable, primary_location_id, date_of_joining, date_of_exit nullable, exit_reason nullable, default_weekly_off_day nullable, status ENUM[ACTIVE,INACTIVE], must_change_password bool, failed_attempts, locked_until, bank_account_no_enc, bank_ifsc, bank_account_name, bank_details_updated_at, device_id_bound nullable, location_consent_at nullable, emergency_contact_name nullable, emergency_contact_phone nullable, emergency_contact_relation nullable)` **[v2.0]** `designation`, `exit_reason` and `emergency_contact_*` are new (emergency contact provisional, OQ-01). `status` is the employment status (ACTIVE/INACTIVE) and, together with `date_of_joining`/`date_of_exit`, is the whole employment lifecycle in MVP (Section 6.2).
- `user_locations(user_id, location_id)` – extra allowed punch locations
- `refresh_tokens(user_id, family_id, token_hash, device_id, expires_at, revoked_at)`
- `password_resets(user_id, otp_hash, expires_at, used_at, channel)`

**Attendance**

- `attendance(user_id, date, check_in_at, check_in_lat, check_in_lng, check_in_accuracy_m, check_in_location_id, check_in_distance_m, check_out_at, check_out_lat, check_out_lng, check_out_accuracy_m, check_out_location_id, check_out_distance_m, status ENUM[PRESENT,HALF_DAY,ABSENT,LEAVE,WEEKOFF,HOLIDAY], worked_minutes, missed_check_out bool, worked_on_non_working_day bool, is_mock_location_flag, device_id, source ENUM[APP,WEB,ADMIN_CORRECTION]) UNIQUE(user_id,date)`
- `attendance_corrections(user_id, date, requested_check_in, requested_check_out, reason, status ENUM[PENDING_MANAGER,PENDING_HR,APPROVED,REJECTED,CANCELLED], approval_id)`
- `holidays(date, name, location_id nullable)`

**Leave**

- `leave_types(code, name, annual_quota, accrual_frequency ENUM[ANNUAL,MONTHLY], is_paid, is_quota_limited, carry_forward_max, allow_half_day, requires_attachment_after_days)`
- `leave_balances(user_id, leave_type_id, year, opening, accrued, used, pending, adjusted)`; **available = opening + accrued + adjusted − used − pending**
- `leave_requests(user_id, leave_type_id, from_date, to_date, is_half_day, half_day_session ENUM[FIRST,SECOND], days, reason, attachment_file_id, status ENUM[PENDING_MANAGER,PENDING_HR,APPROVED,REJECTED,CANCELLED,REVOKED], approval_id)`
- `leave_request_allocations(request_id, year, days)` – splits a request that crosses a year boundary across each year's balance

**Week-off**

- `weekoff_requests(user_id, week_start_date, weekoff_date, replaces_date, reason, status ENUM[PENDING_HR,APPROVED,REJECTED,CANCELLED,REVOKED], approval_id)` UNIQUE active request per (user, week)
- `weekoff_assignments(user_id, date, source_request_id nullable)` – the applied record (swapped week-offs only)
- `weekoff_policy(max_per_week default 1, min_notice_days default 1, default_weekly_off_day default SUNDAY)`

**Approvals (generic)**

- `approvals(entity_type ENUM[LEAVE,WEEKOFF,REIMBURSEMENT,ATTENDANCE_CORRECTION], entity_id, requester_id, current_step, status ENUM[PENDING,APPROVED,REJECTED,CANCELLED], last_action_at)` **[v2.0]** `created_at` is the submission date (exposed as `submitted_at`); `last_action_at` is written in the same transaction as every step decision, reassignment, re-point or cancellation (Section 8.1).
- `approval_steps(approval_id, step_no, role_required ENUM[MANAGER,HR,ADMIN], assignee_id nullable, approver_id nullable, decision ENUM[PENDING,APPROVED,REJECTED,SKIPPED], comment, decided_at, activated_at)` – `activated_at` (**[v2.0]**) is when the step became the current step (Section 8.1); `assignee_id` = the specific person responsible (always set for MANAGER steps); `approver_id` = who actually decided

**Payroll**

- `salary_structures(user_id, effective_from, basic, hra, other_allowances JSON, pf_applicable, esi_applicable, pt_applicable, tds_monthly)` – versioned by `effective_from`; never edited in place
- `payroll_runs(month, year, status ENUM[DRAFT,LOCKED,PUBLISHED], calendar_days, created_by, locked_at, lock_override_reason nullable) UNIQUE(year,month)`
- `payroll_items(run_id, user_id, paid_days, lop_days, salary_snapshot JSON, bank_snapshot_enc, earnings JSON, deductions JSON, reimbursements_added, adjustments_total, gross, total_deductions, net_pay, payment_status ENUM[UNPAID,PAID], paid_at, utr)`
- `payroll_adjustments(user_id, source_run_id nullable, target_run_id nullable, kind ENUM[EARNING,DEDUCTION,PAID_DAYS], amount, paid_days_delta, reason, created_by, applied_in_run_id nullable)` – carries corrections into the next unlocked run; `reason` is mandatory. For `PAID_DAYS`, `amount` is server-derived; it is zero for an adjustment applied within its own DRAFT run (because the base proration is recalculated) and is the signed paise valuation for a post-lock carry-forward (7.5 clarification 3).
- `payout_exports(run_id, file_id, format, generated_by, total_amount, row_count)`
- `payslips(payroll_item_id, file_id, published_at)`

**Reimbursement**

- `reimbursement_claims(user_id, claim_no, from_date, to_date, total_original, total_approved, paid_amount, status ENUM[DRAFT,SUBMITTED,MANAGER_APPROVED,APPROVED,REJECTED,PAID,CANCELLED], approval_id, payroll_item_id nullable, paid_by, paid_at, payment_ref)` – `total_original` and `total_approved` are sums of the item columns
- `reimbursement_items(claim_id, expense_date, category, description, original_amount, approved_amount nullable, approval_remark nullable, bill_file_id)` – `original_amount` is immutable after submission; `approved_amount` defaults to `original_amount` and may be reduced by an approver; a reduction requires `approval_remark`

**Employee documents [v2.0]**

- `employee_documents(user_id FK users, category ENUM[IDENTITY,ADDRESS_PROOF,EDUCATIONAL_CERTIFICATE,EMPLOYMENT_AGREEMENT,JOINING_DOCUMENT,OTHER], document_name, description nullable, file_id FK files UNIQUE, uploaded_by FK users)` – the upload date is `created_at` (exposed as `uploaded_at`). One row per uploaded file. Replacing a document means uploading a new one and soft-deleting the old one; there is no versioning in MVP. Soft-deleted rows keep their file object (retention: OQ-11).

**Common**

- `files(owner_id, storage_key, mime, size, sha256, purpose ENUM[LEAVE_ATTACHMENT,REIMBURSEMENT_BILL,PAYSLIP,PAYOUT_EXPORT,EMPLOYEE_DOCUMENT])` **[v2.0]** For `EMPLOYEE_DOCUMENT`, `owner_id` is the employee the document belongs to, and the file is never served through the generic files endpoint (Section 6.4)
- `notifications(user_id, title, body, entity_type, entity_id, read_at)`
- `audit_logs(actor_id, action, entity_type, entity_id, before, after, ip, device, created_at)` (no soft delete, append-only)
- `settings(key, value JSON)`

Indexes: `users(employee_code)`, `attendance(user_id,date)`, `leave_requests(user_id,status)`, `approval_steps(role_required,decision)`, `approval_steps(assignee_id,decision)`, `reimbursement_claims(user_id,status)`. **[v2.0]** Added: `approvals(status,entity_type)`, `approval_steps(decision,activated_at)`, `employee_documents(user_id,category)`, `users(department_id,status)`.

## 6. Authentication and user administration

**Login:** `employee_code` + `password`. Same API for web and Android.

- Lock account for 15 min after 5 failed attempts. Generic error message ('Invalid employee code or password').
- Inactive/deleted users cannot log in; their tokens are revoked.
- Password policy: min 8 chars, at least 1 letter and 1 digit.
- Admin-created or admin-reset users get a temporary password and `must_change_password = true`; the app forces a change on first login. The temporary password is shown to the Admin once and can be sent through `MessageGateway` (email/SMS); it is never stored or logged in plain text.
- Android stores tokens in `flutter_secure_storage`. Web keeps the refresh token in an httpOnly, Secure, SameSite=Strict cookie and protects `/auth/refresh` with a CSRF token (double-submit).
- Refresh tokens rotate on every use. Re-use of an already-rotated token revokes the whole token family (`family_id`).
- First login shows a privacy and consent screen for location collection; the acceptance time is stored in `location_consent_at`. Attendance is blocked until accepted.

**Employee password reset (self-service):**

1. Enter employee code. The response is always the same generic message, whether or not the code exists. If it exists, a 6-digit OTP is sent through `MessageGateway` to the registered email/phone (expires in 10 min, max 3 attempts, rate limited per code and per IP).
2. Verify OTP, set new password, all refresh tokens revoked.
3. Also: logged-in 'Change password' requiring the old password.

**Admin user management:** create, edit (name, email, phone, role, manager, department, designation, location, joining/exit information, emergency contact, default weekly off), reset password to a temporary one, activate, deactivate, delete (soft), bulk-import via CSV (Section 6.3). Every action is audit-logged. Admin cannot delete or deactivate themselves or the last active Admin. Changing `manager_id`, or deactivating a user who has pending approvals assigned to them, triggers the re-pointing rules in Section 8. **[v2.0]** Profile, onboarding, import and document rules are in Sections 6.1–6.4.

**Bank details:** only HR and Admin can edit them (`PATCH /users/:id/bank-details`). Every change is audit-logged, the employee is notified, and `bank_details_updated_at` is shown on the payroll review screen. Encryption key comes from the secret store, never the repo.

**Seed:** one Admin (`ADMIN001`) created by the seed script with its initial password read from the `SEED_ADMIN_PASSWORD` environment variable; forced password change on first login.

### 6.1 Employee profile **[v2.0]**

Employee profile management is part of User Administration (the `users` module). There is no separate employee or onboarding module.

| Group | Fields (all on `users`) |
| --- | --- |
| Identity and employment | `employee_code` (unique, immutable after creation), `name`, `role`, `status` (employment status: ACTIVE or INACTIVE), `department_id`, `designation` (free text), `manager_id`, `primary_location_id`, `date_of_joining`, `date_of_exit`, `exit_reason` |
| Contact | `email`, `phone` |
| Emergency contact (provisional, OQ-01) | `emergency_contact_name`, `emergency_contact_phone`, `emergency_contact_relation` (all optional) |
| Payroll (unchanged) | bank details, handled only as in "Bank details" above |

**Visibility (server-enforced, field-level):**

- Employee: own profile through `GET /me`.
- Manager: direct reports only, and only `employee_code`, `name`, `department`, `designation`, `email`, `phone`, `date_of_joining`, `status`. Never emergency contact, exit reason, bank details or documents.
- HR and Admin: all profile fields; bank account number masked to the last 4 digits (full number only inside the existing payroll and payout flows).

**Who edits what:** Admin edits every profile field. An employee edits only the emergency contact, through `PATCH /me/profile`. Email and phone are not self-editable, because they are the password-reset channel. HR is read-only on profile fields (OQ-04) and keeps bank-details editing (v1.1). Every change writes an audit entry with before/after; an email or phone change also sends an in-app notification to the employee.

**Validation (one shared schema in `packages/shared`, used by API, import and web forms):**

- `employee_code`: trimmed, stored upper-case, `^[A-Z0-9][A-Z0-9_-]{2,19}$`, unique including soft-deleted users (OQ-08).
- `name`: 1–100 characters. `designation`: ≤ 100. Emergency contact name ≤ 100, relation ≤ 50.
- `email`: valid format, stored lower-case, unique among non-deleted users (OQ-09). `phone`: normalised to E.164; a 10-digit Indian mobile gets `+91`. A user must have at least one of email or phone, because forgot-password needs a channel.
- `date_of_exit` ≥ `date_of_joining`. `manager_id`: an ACTIVE user, not the user themselves, and creating no reporting cycle. `department_id` and `primary_location_id` must exist and be active.
- Required on create (API and import): `employee_code`, `name`, `role`, `date_of_joining`, `department`, `primary_location`, and one of email/phone (OQ-16).

### 6.2 Onboarding and employment lifecycle **[v2.0]**

Onboarding is not a separate system. It is the existing flow of this section: **Admin creates the user (form or CSV) → temporary password with `must_change_password = true` → first login forces a password change → location-consent screen → user is fully active.** The users table shows a derived read-only "First login pending" indicator (`must_change_password = true`). No onboarding tasks, checklists, e-signatures or candidate records exist in MVP.

- **Joining.** `date_of_joining` drives attendance rows, leave accrual and payroll proration (existing rules). A future-dated joining date is allowed.
- **Exit.** Admin sets `date_of_exit` and optionally `exit_reason`. The user stays ACTIVE until deactivated; days after `date_of_exit` are excluded from attendance, leave and payroll (existing rules).
- **Deactivate** (`POST /users/:id/deactivate`, body `date_of_exit?`, `exit_reason?`): sets `status = INACTIVE`; if `date_of_exit` is empty it is set to the company-local current date unless the Admin supplies one; revokes all refresh tokens and the FCM device token; re-points or un-assigns approvals the user held (Section 8); writes an audit entry. The user cannot log in. Deactivation never removes the user from payroll for months they worked (Section 15, item 8). Not allowed on oneself or the last active Admin. No automatic deactivation on the exit date (OQ-10).
- **Activate** (`POST /users/:id/activate`, body `date_of_exit` = null or a date on/after today): sets `status = ACTIVE`; audit entry. History is not back-filled for the inactive period.
- **Delete** (soft) is unchanged from v1.1.
- `PATCH /users/:id` does not change `status`; the two endpoints above do, so their side effects always run.
- Pending requests raised by a deactivated employee are left as they are (OQ-07).

### 6.3 CSV bulk import **[v2.0]**

`POST /users/import` (Admin, multipart `file`). The import is **all-or-nothing**: either every row is valid and all users are created in one transaction, or nothing is created.

**Columns** (header row required, names case-insensitive, unknown columns rejected):
`employee_code, name, email, phone, role, manager_employee_code, department, designation, primary_location, date_of_joining, date_of_exit, default_weekly_off_day, emergency_contact_name, emergency_contact_phone, emergency_contact_relation`

**Rules:**

- UTF-8 (BOM tolerated), dates `YYYY-MM-DD`, at most `user_import_max_rows` rows (default 500) and 2 MB.
- Allowed `role` values: EMPLOYEE, MANAGER, HR. ADMIN users cannot be imported.
- `department` and `primary_location` must match an existing active record by name (case-insensitive). Nothing is auto-created.
- `manager_employee_code` may refer to an existing ACTIVE user or to another row in the same file. All rows are parsed first, then references are resolved; cycles are rejected.
- Existing `employee_code` (including soft-deleted) is an error. Import creates users only; it never updates. Bank details and salary are not importable.
- Field validation is the shared schema of Section 6.1.

**Modes and responses:**

- `?dry_run=true` validates only and returns the report; nothing is written.
- Without `dry_run`, any error returns HTTP 422 `IMPORT_VALIDATION_FAILED` and creates nothing. Success returns `{ created, users: [{id, employee_code}] }`.
- **Error report:** `details.errors[]` of `{ row, column, code, message }` (row 1 = first data row), and `?format=csv` returns the same as a downloadable CSV (cells beginning with `=`, `+`, `-` or `@` are neutralised). Codes: `REQUIRED`, `INVALID_FORMAT`, `INVALID_VALUE`, `DUPLICATE_IN_FILE`, `ALREADY_EXISTS`, `UNKNOWN_REFERENCE`, `MANAGER_CYCLE`, `UNKNOWN_COLUMN`, `TOO_MANY_ROWS`. All errors are reported in one pass (not just the first).
- Each created user gets a random temporary password (argon2id hashed), `must_change_password = true`. `send_credentials=true` sends them through `MessageGateway` after commit (delivery failures are listed in `delivery_failures` and do not roll back the import). `return_credentials=true` returns them once in the response body. Temporary passwords are never stored or logged in plain text.
- Audit: one `USER_IMPORT` entry (actor, file sha256, row count, outcome, no passwords) plus a `USER_CREATED` entry per user with `source = IMPORT`.
- `GET /users/import/template` returns a CSV template with the header row and one example row.

### 6.4 Employee documents **[v2.0]**

A lightweight document store attached to the employee profile. No OCR, automated verification, expiry workflow, versioning, e-signature or employee self-upload in MVP.

**Categories:** IDENTITY (identity documents), ADDRESS_PROOF, EDUCATIONAL_CERTIFICATE, EMPLOYMENT_AGREEMENT, JOINING_DOCUMENT, OTHER.

**Rules:**

- **Upload** (`POST /users/:id/documents`, HR and Admin, multipart): `file`, `category` (required), `document_name` (required, 1–150 characters), `description` (optional, ≤ 500). The upload date and uploader are recorded automatically.
- **File checks:** PDF, JPG or PNG, detected by content (magic bytes) and not by extension or client MIME type; size ≤ `employee_document_max_mb` (default 5); sha256 stored; the existing virus-scan hook runs; the original filename is sanitised and kept only as metadata.
- **Storage:** the existing `files` module and private bucket, `purpose = EMPLOYEE_DOCUMENT`, storage key `employee-documents/<user_id>/<uuid>` (no personal data in the key), encryption at rest, no public URLs.
- **Access:** HR and Admin only (OQ-06). Managers and employees get 403. Ownership is checked on every `:id` and `:docId` (a document must belong to the `:id` in the path, otherwise 404).
- **Single guarded path:** `GET /files/:id/url` returns 403 for any file with `purpose = EMPLOYEE_DOCUMENT`. Documents are reached only through `/users/:id/documents/...`.
- **View/download:** `GET /users/:id/documents/:docId/download?disposition=inline|attachment` (default `attachment`) writes the audit entry first, then returns a signed URL valid for ≤ 300 seconds. A successful inline view and an attachment download are both audited as `DOCUMENT_ACCESSED`, with the disposition recorded.
- **List:** `GET /users/:id/documents` returns metadata only (category, name, description, `uploaded_at`, `uploaded_by`, size, mime). Every list request is audited as `DOCUMENT_LISTED`, including an empty result. Listing metadata is an access and must not be treated as unaudited.
- **Edit:** `PATCH /users/:id/documents/:docId` changes `document_name`, `category` or `description` only; file content is immutable. **Delete:** `DELETE` is a soft delete; the stored object is retained (OQ-11). Deleted documents are not listed; restore is not in MVP.
- Documents of deactivated or soft-deleted users stay available to HR and Admin.
- **Audit actions:** `DOCUMENT_LISTED`, `DOCUMENT_UPLOADED`, `DOCUMENT_UPDATED` (before/after), `DOCUMENT_ACCESSED` (includes `inline` or `attachment` disposition), `DOCUMENT_DELETED`, and `DOCUMENT_ACCESS_DENIED`. Record actor, target employee/document where known, timestamp, outcome and request correlation ID. Audit successful metadata listing, viewing, downloading, uploading, metadata modification and deletion, plus denied/unauthorised access attempts. Do not log file contents, credentials, signed URLs, access tokens or other secrets. Audit `before`/`after` JSON contains metadata only.

## 7. Core business rules

### 7.1 Attendance with location verification (strict)

**Principle: no verified location = no attendance record.**

1. The app requests precise location permission. If denied or GPS is off, show a blocking screen with an 'Enable location' action; the Check-in button stays disabled.
2. On Check-in/Check-out the client sends `lat, lng, accuracy_m, captured_at, device_id, is_mock` (plus a Play Integrity token when `require_play_integrity` is true) to `POST /attendance/check-in` or `/check-out`.
3. **The server verifies** (client checks are only UX):
   - Accuracy ≤ `max_accuracy_m` (50), otherwise reject: 'Location not accurate, try again'.
   - `captured_at` within 2 minutes of server time (a freshness check only).
   - Distance (Haversine) to at least one allowed location of the user (`primary_location` + `user_locations`) ≤ that location's `radius_m`.
   - `is_mock` is false (Android `Position.isMocked`); if true, reject and write an audit entry. This flag is reported by the device, so it is a deterrent, not proof; `require_play_integrity` adds device attestation.
4. **Server time is the authority.** `check_in_at` and `check_out_at` are the server's receive time. Client time is never stored as the punch time.
5. On failure return `LOCATION_VERIFICATION_FAILED` with the reason and distance; **no attendance row is written** (the rejected attempt is audit-logged).
6. One check-in and one check-out per day (multiple punch pairs are out of scope). Check-out requires an existing check-in, and both must fall on the same company-local date.
7. Day result: `PRESENT` if worked ≥ `full_day_minutes` (480), `HALF_DAY` if worked ≥ `half_day_minutes` (240) and below full, otherwise `ABSENT`. Never round worked minutes before comparing to thresholds.
8. **Nightly job** (just after company-local midnight, for the day that ended), for every active user within their joining/exit dates:
   - Day with no punch: create the row as `HOLIDAY`, `WEEKOFF` (baseline weekly off or approved swap, Section 7.3), `LEAVE` (approved leave) or `ABSENT`, in that order of precedence.
   - Check-in without check-out: set `missed_check_out = true` and `status = HALF_DAY`. Payroll counts it as 0.5 paid day until an approved or HR correction changes it.
   - Completed punch pair: compute `status` per rule 7.
9. **Punch on a non-working day.** Punching on a day that is approved `LEAVE`, `WEEKOFF` or `HOLIDAY` is allowed. The row keeps that calendar classification as `status`, stores the real `worked_minutes`, and sets `worked_on_non_working_day = true`. Payroll uses the classification (no extra pay or comp-off in v1); HR sees these days in a report.
10. **Corrections.** Employees request a correction (`attendance_corrections`, approval Manager → HR, Section 8). HR or Admin can also correct directly with a mandatory reason (`PATCH /attendance/:id/correct`, `source = ADMIN_CORRECTION`). Every correction recomputes `status` and writes an audit entry. If the month's payroll is already locked, create a `payroll_adjustments` row for the next run instead of changing the locked run.
11. Web may check in only if the browser provides geolocation and it passes the same server checks (setting `allow_web_attendance`, default true).

**Views:** Weekly (Mon–Sun) and Monthly calendar with colour-coded status chips, summary counts (present, absent, half-day, leave, week-off, holiday, total hours), and tap-a-day to see punch times and location name.

**[v2.0] Employment period.** A punch is accepted only on a company-local date inside the user's employment period (`date_of_joining` to `date_of_exit` inclusive, user ACTIVE). Otherwise the server returns `NOT_EMPLOYED_ON_DATE` and writes no attendance row (the attempt is audit-logged), consistent with the nightly job and leave rules (OQ-17).

### 7.2 Leave

- Employee sees balances per leave type on the Leave screen and while applying.
- Applying validates: balance available (for quota-limited types), no overlap with existing approved/pending leave, dates not before joining or after exit, half-day only if allowed, attachment if required.
- Day count excludes holidays and week-offs (baseline and approved swaps) inside the range; a half-day counts 0.5.
- A request that crosses 31 Dec / 1 Jan is split by calendar year into `leave_request_allocations`; each year's balance must cover its part, otherwise the request is rejected.
- On submit (inside one transaction with a row lock on the balances): `pending += days` per allocation; create an approval with steps **1 MANAGER → 2 HR** (Section 8).
- Manager approves → moves to HR. Manager rejects → `REJECTED`, pending released. HR approves → `APPROVED`, `pending -= days`, `used += days`, attendance auto-marked `LEAVE`. HR rejects → `REJECTED`, pending released.
- Employee may cancel while pending; cancellation releases the full pending amount. HR may revoke **approved leave that has not started**: reverse `used`, restore attendance classification, audit the reason. Leave already taken is changed only through attendance corrections and payroll adjustments, never by revoking.
- Status shown to employee: *Pending with Manager*, *Pending with HR*, *Approved*, *Rejected (with comment)*, *Cancelled*, *Revoked*.
- HR can adjust balances (mandatory reason, audit-logged).
- **Accrual** is set per leave type (`accrual_frequency`, `annual_quota`):
  - `ANNUAL`: the full quota is credited on 1 January. In the joining year it is prorated: quota × remaining months ÷ 12, counting the joining month only if the employee joined on or before the 15th, rounded to the nearest 0.5.
  - `MONTHLY`: quota ÷ 12 is credited on the 1st of each month from the joining month (same 15th rule).
  - Carry-forward: at year rollover, `min(unused, carry_forward_max)` is added to next year's `opening`. HR configures quota, frequency and cap per type.

### 7.3 Week-off (swap model)

- Every employee has a **baseline weekly off**: `users.default_weekly_off_day`, otherwise the company default (Sunday). Each Mon–Sun week has exactly `weekly_offs_per_week` (1) off day. Baseline offs need no request; the nightly job marks them `WEEKOFF`.
- The employee requests a **swap** for a week: picks a date in that week (at least `min_notice_days` ahead). The request stores the date it replaces (`replaces_date`). On approval the baseline day of that week becomes a working day and the selected date becomes `WEEKOFF`. At most one active request per week.
- Cannot select a holiday or a date with approved leave.
- Approval: **HR only** (single step, Section 8). On approval create a `weekoff_assignments` row and update attendance classification for both dates. Rejection notifies the employee.
- Employee may cancel while pending. HR can revoke an approved swap (baseline restored). Changing an approved swap requires a new request.

### 7.4 Reimbursement

- Employee creates a claim: selects a **date range**, adds line items (expense date within the range, category, description, amount entered as `original_amount`), each with a **bill upload** (JPG/PNG/PDF, ≤ 5 MB, camera capture on Android). At least one bill per item; `total_original` is calculated.
- Submit → approval steps **1 MANAGER → 2 ADMIN**. Statuses: `SUBMITTED → MANAGER_APPROVED → APPROVED → PAID`. Reject at any step ends the claim with a comment; the employee may create a new claim.
- Approvers may reduce an item's `approved_amount`; a reduction requires `approval_remark`. `original_amount` never changes. `total_approved` is the sum of `approved_amount`.
- After `APPROVED`, **HR or Admin** marks it `PAID` (single or bulk) with payment reference and date; `paid_amount` is set to `total_approved`. Both roles are allowed on these endpoints. Paid claims are immutable.
- **Payroll option** (`add_reimbursement_to_payroll`, default false). When true, at payroll lock every `APPROVED` claim with `payroll_item_id IS NULL` is attached to its employee's payroll item (`reimbursements_added += total_approved`, `payroll_item_id` set). From then on manual mark-paid returns 409; the claim becomes `PAID` when that payroll item is marked paid. A claim can attach to only one payroll item.
- Duplicate bill guard: the same file hash for the same user is flagged to the approver.

### 7.5 Payroll, payout sheet and payslips

**Paid-day rules (all per company-local calendar day):**

| Day classification | Paid fraction |
| --- | --- |
| `PRESENT` | 1.0 |
| `HALF_DAY` | 0.5, plus 0.5 if the other half is covered by approved **paid** half-day leave |
| `ABSENT` | 0 |
| `LEAVE` (full day) | 1.0 if paid leave type, 0 if unpaid (Loss of Pay) |
| `WEEKOFF`, `HOLIDAY` | 1.0 |
| Before joining or after exit | excluded from the month |

A day never counts more than 1.0 and overlapping categories are never counted twice (a holiday inside approved leave counts once, as `HOLIDAY`). `paid_days` = sum of fractions; `lop_days` = days in scope − `paid_days`, where days in scope run from `max(joining date, month start)` to `min(exit date, month end)`.

**Amounts:** each earning component = `round_half_up(monthly_component × paid_days ÷ calendar_days_in_month)`, computed in paise per component. Statutory deductions (PF, ESI, PT, TDS) are entered by HR per employee and are not prorated unless the structure says so.

**Run steps:**

1. HR creates a `payroll_run` for a month (one per month). The system computes each employee whose employment period overlaps the payroll month (see clarification 1), including `paid_days`, `lop_days`, earnings and deductions from attendance and the `salary_structures` row effective on the month's last day, and applies eligible unapplied `payroll_adjustments` targeted at this run or carried forward from an earlier locked run.
2. HR reviews and may add item-level adjustments (mandatory reason, stored as `payroll_adjustments`).
3. **Pre-lock checks** (`GET /payroll/runs/:id/checks`): unresolved `missed_check_out` days, pending leave / week-off / correction requests that touch the month, employees without valid bank details, and bank details changed since the run was created. Blocking items stop the lock unless HR supplies `lock_override_reason`, which is audit-logged.
4. **Lock.** The run becomes immutable. Each item stores `salary_snapshot` and `bank_snapshot_enc` as of lock time. Later corrections (attendance, leave revocation) become `payroll_adjustments` for the next run; a locked run is never edited.
5. **Bank payout sheet:** from a locked run HR exports a file for bulk bank upload covering items with `payment_status = UNPAID` and `net_pay > 0`. Default format is CSV with columns: `Sr No, Employee Code, Beneficiary Name, Account Number, IFSC, Amount, Payment Mode (NEFT/IMPS), Narration (Salary MMM-YYYY), Employee Email`. The exporter is pluggable (`BankFormatAdapter`) so a specific bank's template can be added by config. Validate IFSC (`^[A-Z]{4}0[A-Z0-9]{6}$`), non-empty account number and amount > 0; list invalid rows in a pre-export error report. Export writes `payout_exports` and an audit entry.
6. HR marks items `PAID` (all or selected) after bank confirmation, with optional UTR.
7. **Publish payslips:** generates a PDF per employee (company header, employee details, earnings, deductions, net pay in figures and words, attendance summary). Employees download from the Payslips screen (month list, PDF download and share) and can only access their own; downloads use short-lived signed URLs.

**[v2.0] Clarifications to 7.5.** These close gaps in v1.1 without changing any rule above (see Appendix A, R-1 and R-2; confirm in OQ-12).

1. **Payroll scope.** A run includes every user whose employment period overlaps the month: `date_of_joining ≤ month end` and (`date_of_exit` is null or `date_of_exit ≥ month start`), **regardless of current `status` or `deleted_at`**. A leaver who was deactivated after their last working day is therefore still included for that month. The payroll run step uses this employment-period definition, not current active status.
2. **Item totals.** `gross` = sum of earning components plus EARNING adjustments. `total_deductions` = sum of deduction components plus DEDUCTION adjustments. `net_pay = gross − total_deductions + reimbursements_added`. `adjustments_total` is informational (the net effect already included in the lines above). The payout sheet amount is `net_pay`, so a reimbursement attached to payroll is paid through the payout sheet and nowhere else (Section 15).
3. **`PAID_DAYS` adjustments.** `paid_days_delta` is a signed decimal day fraction (precision 2; e.g. `+1.00`, `-0.50`) and must be non-zero for `kind = PAID_DAYS`. For an adjustment entered against a DRAFT run, the server adds the delta to the attendance-derived `paid_days` before calculating earnings; it then recomputes `lop_days = days_in_scope − adjusted_paid_days` and re-prorates every monthly earning component using the existing formula. The resulting `paid_days` and `lop_days` are stored on the payroll item. The adjusted value must remain within `0 ≤ paid_days ≤ days_in_scope`; out-of-range adjustments are rejected with `PAID_DAYS_OUT_OF_RANGE` (never silently clamped). The server derives the monetary effect; clients cannot submit or override it.

   For a correction discovered after the source payroll run is LOCKED, the locked item is never changed. The correction is carried to the next unlocked run as an unapplied `PAID_DAYS` adjustment linked to `source_run_id` and `target_run_id`. Its monetary `amount` is calculated from the source run's locked salary snapshot: `round_half_up((sum of monthly earning components in source salary_snapshot ÷ source calendar_days) × paid_days_delta)`, in paise. Positive deltas increase gross; negative deltas reduce gross. In the target run this amount is included once in the signed payroll-adjustment earnings total; the target run's own `paid_days` is not changed because the delta belongs to the source period. `paid_days_delta` remains available for traceability. The adjustment is marked applied only in the same transaction that locks the target run. If the source snapshot or source calendar-day count is unavailable, the adjustment is a blocking pre-lock error and HR must resolve it; the system must not estimate from the target month's salary.

   Validation: only HR may create these adjustments; a mandatory reason is required; the employee must belong to the source/target payroll item; source run must be LOCKED when `source_run_id` is set; target run must be DRAFT and the next eligible unlocked run; the delta must be non-zero and use at most two decimal places; the source-period adjusted paid days must remain within the source employment-period day count, calculated from the joining/exit dates and source payroll month; duplicate application is prevented by `applied_in_run_id` and a database transaction/unique guard. For a DRAFT-run adjustment, `source_run_id` is null, `amount` is stored as zero to prevent double counting, and the delta is checked against that item's current paid days. For every `PAID_DAYS` adjustment, `amount` is server-derived (not user-entered). Locked or published runs reject all edits and adjustments.

4. **Reporting.** Payroll summaries (Section 7.6) read these stored item values, never recompute them. Summaries of a DRAFT run are labelled provisional.

### 7.6 Reports and HR dashboard **[v2.0]**

An extension of the existing `reports` module. Read-only: reports never change any state. Everything is computed server-side from the source-of-truth tables (no separate reporting tables, no duplicated data), uses company-local dates, and returns money as integer paise.

**Common filters** (where relevant): `from`, `to` (company-local `YYYY-MM-DD`, inclusive, maximum span `report_max_range_days`, default 366), `department_id`, `user_id`, `attendance_status` (PRESENT, HALF_DAY, ABSENT, LEAVE, WEEKOFF, HOLIDAY). A Manager's results are always limited to direct reports, whatever filters are sent.

**Exports:** every report endpoint below accepts `?format=json` (default), `csv` or `xlsx`, and needs the same permission as viewing. CSV is UTF-8 with BOM. Cells beginning with `=`, `+`, `-` or `@` are neutralised against formula injection. Money columns are written in rupees with two decimals, converted from paise without floating-point arithmetic, with `(₹)` in the header. Exports are capped at `report_export_max_rows` (default 50,000; beyond that the API returns 422 `EXPORT_TOO_LARGE` asking for narrower filters). Every export writes an audit entry `REPORT_EXPORTED` (actor, report, filters, row count; no data). The dashboard itself is view-only and not exported; its underlying reports are.

**Report catalogue**

| Report | Endpoint | Roles | Filters | Phase |
| --- | --- | --- | --- | --- |
| Monthly attendance summary | `GET /reports/attendance/monthly-summary?month=YYYY-MM` | HR, Admin, Manager (team) | department, employee, attendance status | 2 |
| Department-wise attendance | `GET /reports/attendance/department-wise` | HR, Admin | from/to, department | 2 |
| Monthly regularisation summary | `GET /reports/attendance/corrections-summary` | HR, Admin, Manager (team) | from/to, department, employee | 3 |
| Leave calendar | `GET /leave/calendar` | HR, Admin (all); Manager (team) | from/to, department, employee | 3 |
| Leave utilisation summary | `GET /reports/leave/utilisation?year=YYYY` | HR, Admin; Manager (team) | department, employee, leave type | 3 |
| Reimbursements by category | `GET /reports/reimbursements/by-category` | HR, Admin | from/to, department, employee | 5 |
| Approved vs paid reimbursements | `GET /reports/reimbursements/approved-vs-paid` | HR, Admin | from/to, department, employee | 5 |
| Payroll summary | `GET /reports/payroll/summary?month&year` | HR; Admin (aggregates only) | department | 6 |
| Attendance detail, leave detail, reimbursement detail, non-working-day punches (v1.1) | `/reports/attendance`, `/reports/leave`, `/reports/reimbursements`, `/reports/non-working-day-punches` | HR, Admin (Manager: team where v1.1 allows) | as applicable | 7 |
| HR dashboard | `GET /reports/hr-dashboard` | HR, Admin | from/to, department | 7 |

**Definitions**

- **Monthly attendance summary:** per employee in scope for the month: counts of PRESENT, HALF_DAY, ABSENT, LEAVE, WEEKOFF, HOLIDAY days, total worked hours (`worked_minutes ÷ 60`, unrounded minutes summed first), `missed_check_out` days, `worked_on_non_working_day` days, and `attendance_pct`. Only finalised days (before today, company-local) are counted; the response carries `as_of`. "In scope" means employed on at least one day of the month (Section 15, item 8).
- **Attendance percentage (`attendance_pct`)** = (`PRESENT` days + 0.5 × `HALF_DAY` days) ÷ (days classified `PRESENT`, `HALF_DAY` or `ABSENT`) × 100. `LEAVE`, `WEEKOFF` and `HOLIDAY` days are excluded from the denominator. It is an attendance measure, not paid days; payroll uses Section 7.5 (OQ-14).
- **Department-wise attendance:** the same measures aggregated per department plus headcount; users with no department appear under "Unassigned".
- **Monthly regularisation summary:** per month in the range: correction requests submitted (by creation date), approved, rejected, cancelled, still pending (as of now), and direct HR/Admin corrections (audit action `ATTENDANCE_CORRECTED`).
- **Leave calendar:** approved leave per employee per day for the range; pending leave is shown flagged "pending". Only employee, department, leave type, half-day marker and status are returned. Reason and attachments are never included.
- **Leave utilisation:** per employee and leave type for the year: `opening`, `accrued`, `adjusted`, `used`, `pending`, `available` (Section 5 formula) and `utilisation_pct` = `used ÷ (opening + accrued + adjusted)` × 100 (0 when the denominator is 0).
- **Reimbursements by category:** per `category`: item count, sum of `original_amount`, sum of `approved_amount`, over claims whose submission date falls in the range and whose status is SUBMITTED, MANAGER_APPROVED, APPROVED or PAID (DRAFT, REJECTED, CANCELLED excluded). Submission date is `approvals.created_at` of the claim.
- **Approved vs paid:** over the same claim set: claims and amount submitted (`total_original`), approved (`total_approved` of APPROVED and PAID claims), paid (`paid_amount`), approved-but-unpaid (difference), and amount still awaiting approval. Payment route (manual or via payroll) is shown.
- **Payroll summary:** for a month: run status, headcount, total gross, total deductions, total reimbursements added, total net payable, paid and unpaid net, each also by department. Sums of stored `payroll_items` values (Section 7.5, clarification 2).

**HR dashboard tiles**

Dashboard filters are `from`/`to` (default: first day of the current company-local month to today) and `department_id`. Snapshot tiles ignore the date range.

| # | Tile | Definition |
| --- | --- | --- |
| 1 | Total employees | Non-deleted users (ACTIVE + INACTIVE), snapshot |
| 2 | Active employees | Non-deleted users with `status = ACTIVE`, snapshot |
| 3 | Inactive employees | Non-deleted users with `status = INACTIVE`, snapshot |
| 4 | Today's present | Employed, ACTIVE users with a check-in today, excluding those classified as holiday, week-off or full-day leave (precedence below) |
| 5 | Today's absent | Expected workforce today with no check-in yet. A live, provisional figure labelled "not checked in"; the final `ABSENT` classification is written by the nightly job |
| 6 | Employees on leave | Users with approved leave covering today (full-day, or half-day and not yet checked in) |
| 7 | Attendance percentage | `attendance_pct` over the date range, finalised days only |
| 8 | Department-wise distribution | Active employees per department (and "Unassigned"), snapshot |
| 9 | Monthly attendance trend | `attendance_pct` per calendar month overlapping the range (default last 6 months) |
| 10 | Pending approvals | Approvals with `status = PENDING`, split by entity type and by ageing band (Section 8.1); department is the requester's |
| 11 | Monthly payroll summary | Payroll summary (above) for the month containing `to` |
| 12 | Monthly reimbursement summary | Approved-vs-paid summary for the month containing `to` |

**Today's buckets (tiles 4–6) are mutually exclusive, in this order:** (1) holiday or week-off today: not expected, shown as "not working today"; (2) full-day approved leave: on leave; (3) checked in: present; (4) half-day approved leave and not checked in: on leave; (5) otherwise: absent (not checked in). Together with "not working today" they add up to the employed ACTIVE users in scope.

Out of scope: custom report builder, scheduled or emailed reports, saved filters, advanced BI, predictive or AI analytics. Dashboards may use a Redis cache of at most 60 seconds; correctness never depends on it.

## 8. Approval engine (shared)

**Step configuration**

| Entity | Step 1 | Step 2 |
| --- | --- | --- |
| LEAVE | MANAGER | HR |
| WEEKOFF | HR | – |
| REIMBURSEMENT | MANAGER | ADMIN |
| ATTENDANCE\_CORRECTION | MANAGER | HR |

**Who can decide a step**

- MANAGER step: the requester's current `manager_id`, whatever that person's role. No manager → the step is marked `SKIPPED`.
- HR / ADMIN step: any active user with that role.
- **Nobody approves their own request.** If the eligible approver is the requester: an HR requester's HR step goes to ADMIN, and an Admin requester's ADMIN step goes to HR. If no eligible approver remains, the item stays pending, the Admin is alerted, and nothing is ever auto-approved.
- Changing a user's `manager_id` re-points their pending MANAGER steps to the new manager. Deactivating an approver, or removing a manager with no replacement, leaves those steps unassigned; they appear in the Admin's **Unassigned approvals** queue.
- Admin can reassign any pending step to an eligible user with `POST /approvals/:id/reassign` (reason mandatory, audit-logged).

**Decisions:** `current_step` advances on approval. API: `GET /approvals/pending` (filtered by assignee, role and reporting line), `POST /approvals/:id/approve|reject` with optional comment (mandatory on reject). Every decision writes `audit_logs` and a `notifications` row + FCM push to the requester and the next approver. Deciding an already decided step returns 409. The entity's status is updated in the same transaction (for example `leave_requests.status` moves `PENDING_MANAGER → PENDING_HR → APPROVED`).

### 8.1 Ageing, visibility and history **[v2.0]**

These extend the single approval engine above. There is no second engine and no new approval table.

**Timing fields.**

- `submitted_at` = `approvals.created_at`. `last_action_at` = the latest of submission, any step decision, reassignment, re-point or cancellation.
- `approval_steps.activated_at`: step 1 when the approval is created; step 2 at the moment step 1 is APPROVED or SKIPPED (a skipped manager step activates step 2 at submission). Reassigning or re-pointing a step does **not** reset `activated_at`.
- `pending_age_hours` = now − `activated_at` of the current step. `total_age_hours` = now − `submitted_at`. Both are plain elapsed time.

**Ageing band** (display and reporting only): `NORMAL` below `approval_ageing_warn_days`, `AGEING` from that value up to `approval_ageing_overdue_days`, `OVERDUE` from that value (defaults 2 and 5 days, OQ-13). The band never approves, escalates, reassigns or reminds anything. There is no implicit approval (Section 15).

**Current approver** is returned as one of: `USER` (the step's `assignee_id`), `ROLE_POOL` (an HR or ADMIN step with no specific assignee, meaning any active user with that role), or `UNASSIGNED` with a `reason` of `NO_ELIGIBLE_USER`, `APPROVER_DEACTIVATED` or `MANAGER_REMOVED`.

**Pending status.** One label rule for every entity: "Pending with Manager" / "Pending with HR" / "Pending with Admin" (or the person's name where known), plus the age. Entity statuses (for example `PENDING_MANAGER`) stay exactly as defined in Section 5.

**History.** `GET /approvals/:id` returns `steps[]` (step number, required role, assignee, approver, decision, comment, `activated_at`, `decided_at`) and `events[]` (submission, reassignment, re-point, cancellation). `events[]` is derived from `audit_logs` rows with `entity_type = APPROVAL` and `entity_id = approvals.id`, so every approval action must write its audit entry with that key and, for reassignments, the previous and new assignee. Access: the requester, the current or eligible approver, HR and Admin.

**Visibility.**

- Approvers: `GET /approvals/pending` lists their own queue, oldest first by default, with `submitted_at`, `last_action_at`, `pending_age_hours`, `ageing_band` and the current approver.
- Requesters see current approver, status and age on their own request through the entity endpoints.
- HR and Admin: `GET /approvals/overview` lists all PENDING approvals read-only, filterable by entity type, department, requester, approver, ageing band and unassigned. Deciding a step stays limited to eligible approvers.
- Admin: `GET /approvals/unassigned` (v1.1) adds age and `reason`.
- Overview and history rows carry an entity summary (type, requester, dates, days or amount). They never expose leave reasons, medical attachments or bill images.

## 9. API surface (`/api/v1`, JSON, Bearer auth)

Rows or endpoints marked **[v2.0]** are new or changed. All others are as in v1.1.

| Area | Endpoints |
| --- | --- |
| Auth | `POST /auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/change-password`, `/auth/forgot-password`, `/auth/verify-otp`, `/auth/reset-password`, `POST /auth/accept-location-consent` |
| Users | `GET /users` (Admin; HR read) **[v2.0]** filters `q, status, department_id, manager_id, location_id`; `POST /users` (Admin); `GET /users/:id` (Admin, HR full; Manager direct reports basic **[v2.0]**); `PATCH /users/:id` (Admin; no `status` **[v2.0]**); `DELETE /users/:id` (Admin); `POST /users/:id/reset-password`; **[v2.0]** `POST /users/:id/deactivate`, `POST /users/:id/activate` (Admin); `PATCH /users/:id/bank-details` (HR/Admin); `POST /users/import` **[v2.0]** (`dry_run`, `format=csv`, `send_credentials`, `return_credentials`), `GET /users/import/template` |
| Employee documents **[v2.0]** | `GET /users/:id/documents`, `POST /users/:id/documents` (multipart), `PATCH /users/:id/documents/:docId`, `DELETE /users/:id/documents/:docId`, `GET /users/:id/documents/:docId/download?disposition` (HR/Admin) |
| Me | `GET /me` (own full profile **[v2.0]**), `PATCH /me/profile` (emergency contact only **[v2.0]**), `PUT /me/device-token` |
| Attendance | `POST /attendance/check-in`, `POST /attendance/check-out`, `GET /attendance/today`, `GET /attendance?from&to`, `GET /attendance/summary?month` (own), `GET /attendance/team` (Manager/HR), `PATCH /attendance/:id/correct` (HR/Admin), `POST /attendance/corrections`, `GET /attendance/corrections` |
| Leave | `GET /leave/types`, `GET /leave/balance`, `POST /leave/requests`, `GET /leave/requests` (mine), `POST /leave/requests/:id/cancel`, `POST /leave/requests/:id/revoke` (HR), `GET /leave/approvals`, **[v2.0]** `GET /leave/calendar` (HR/Admin; Manager team) |
| Week-off | `GET/POST /weekoff/requests`, `POST /weekoff/requests/:id/cancel`, `POST /weekoff/requests/:id/revoke` (HR), `GET /weekoff/approvals` (HR) |
| Reimbursement | `POST /reimbursements` (draft), `POST /reimbursements/:id/items`, `POST /reimbursements/:id/submit`, `GET /reimbursements`, `POST /reimbursements/:id/mark-paid`, `POST /reimbursements/mark-paid-bulk` (HR/Admin) |
| Files | `POST /files` (multipart), `GET /files/:id/url` (**[v2.0]** returns 403 for `EMPLOYEE_DOCUMENT` files) |
| Approvals | `GET /approvals/pending` (**[v2.0]** with age fields), `GET /approvals/overview` **[v2.0]** (HR/Admin), `GET /approvals/:id` **[v2.0]** (steps and history), `GET /approvals/unassigned` (Admin), `POST /approvals/:id/approve`, `POST /approvals/:id/reject`, `POST /approvals/:id/reassign` (Admin) |
| Payroll (HR) | `POST /payroll/runs`, `GET /payroll/runs/:id`, `GET /payroll/runs/:id/checks`, `PATCH /payroll/items/:id`, `POST /payroll/adjustments`, `POST /payroll/runs/:id/lock`, `POST /payroll/runs/:id/payout-sheet`, `POST /payroll/runs/:id/mark-paid`, `POST /payroll/runs/:id/publish-payslips` |
| Payslips | `GET /payslips`, `GET /payslips/:id/download` |
| Admin/HR setup | `/locations`, `/departments`, `/holidays`, `/leave-types`, `/leave-balances/adjust`, `/salary-structures`, `/settings`, `/audit-logs` |
| Reports | v1.1: `GET /reports/attendance`, `/reports/leave`, `/reports/reimbursements`, `/reports/non-working-day-punches`. **[v2.0]** `GET /reports/attendance/monthly-summary`, `/reports/attendance/department-wise`, `/reports/attendance/corrections-summary`, `/reports/leave/utilisation`, `/reports/reimbursements/by-category`, `/reports/reimbursements/approved-vs-paid`, `/reports/payroll/summary`, `/reports/hr-dashboard`. All support `?format=csv|xlsx` (Section 7.6) |

Conventions: pagination `?page&limit`; error body `{ "code": "STRING_CODE", "message": "...", "details": {} }`; dates `YYYY-MM-DD`, timestamps ISO-8601 UTC; money as integer **paise** (never floats) with `currency = INR`. **[v2.0]** New error codes: `NOT_EMPLOYED_ON_DATE`, `IMPORT_VALIDATION_FAILED`, `EXPORT_TOO_LARGE`, `DOCUMENT_TYPE_NOT_ALLOWED`, `DOCUMENT_TOO_LARGE` (HTTP 413). Every new endpoint is annotated in OpenAPI and the generated clients are regenerated in the same change.

## 10. Security and compliance rules

- HTTPS only; CORS restricted to the web origin; Helmet; rate limiting on auth and OTP endpoints.
- argon2id hashing; no passwords, OTPs or tokens in logs; bank account numbers encrypted at rest (AES-256-GCM, key from the secret store) and masked in UI (show last 4).
- RBAC guards on every controller; ownership checks on every `:id` route (prevent IDOR).
- Web session: httpOnly + Secure + SameSite=Strict refresh cookie, CSRF token on `/auth/refresh`; refresh-token rotation with reuse detection (Section 6).
- Files: private bucket, type and size validation, virus-scan hook, signed URLs expiring in ≤ 5 min.
- Optional device binding for attendance (setting): first device registered, change needs HR approval. Optional Play Integrity attestation (`require_play_integrity`).
- Location is collected only at the moment of check-in/check-out, in the foreground. No background location. Collection requires the consent screen in Section 6; declare foreground location in the Play Store listing. Review the app against India's DPDP Act requirements before launch.
- Daily encrypted DB backups; audit logs retained 7 years; salary/payroll data retained per statutory norms.
- Android: release build with R8/obfuscation, certificate pinning optional, block rooted devices as a setting (warn by default).

**[v2.0] Additional rules.**

- Employee documents: private bucket with encryption at rest, non-guessable keys, content-type check by magic bytes, virus-scan hook, signed URLs of at most 300 seconds, a single guarded access path, and audit of upload, download, edit, delete and denied access (Section 6.4).
- Sensitive employee data (emergency contact, exit reason, bank details, documents) is returned only according to Section 2.1; field-level filtering happens on the server, never in the client.
- Exports and imports: CSV formula-injection neutralisation, row caps, audit entry for every export and import, no passwords in any import response unless `return_credentials=true`, and no personal data in application logs.
- Every new `:id` route has an ownership or reporting-line test (IDOR), including `docId` belonging to the `:id` in the path.
- Employee documents and profile data are personal data under India's DPDP Act: collect only the fields in Section 6.1, restrict access as above, and settle retention in OQ-11 before launch.

## 11. Design rules (UI/UX)

**Principles:** mobile-first, one primary action per screen, large touch targets (≥ 48 dp), works on low-end Android phones and slow networks, plain language.

**Design tokens (single source in `packages/shared/design-tokens`):**

- Colors: Primary `#1F4EA3` (blue), Primary dark `#163A7A`, Accent `#16A394` (teal), Success `#2E7D32`, Warning `#ED8B00`, Danger `#C62828`, Background `#F6F8FB`, Surface `#FFFFFF`, Text `#1B2430`, Muted text `#5E6B7A`, Border `#E1E6EE`.
- Status colors (fixed everywhere): Present = green, Absent = red, Half-day = amber, Leave = blue, Week-off = purple `#6A4FB3`, Holiday = grey, Pending = amber, Approved = green, Rejected = red, Paid = teal.
- Typography: Inter (web) / Roboto (Android fallback). Scale 12/14/16/20/24/32. Body 14–16.
- Spacing grid 4/8/16/24; radius 12 for cards, 8 for inputs/buttons; elevation minimal (1–2).
- Light theme required; dark theme optional in a later phase.

**Android navigation:** bottom nav with 5 tabs – *Home, Attendance, Leave, Requests (Week-off + Reimbursement + Corrections), Profile*. Managers/HR/Admin get an extra *Approvals* tab with a pending-count badge. Payslips live under Profile and Home shortcuts.

**Key screens:**

- **Login:** Employee Code, Password (show/hide), 'Forgot password?'. No self sign-up. First login: forced password change, then the location consent screen.
- **Home:** greeting, today's status card with big Check-in/Check-out button, location status chip (text pattern 'Within range of \<location name>'; the location name always comes from data), leave balance summary, pending items.
- **Attendance:** Week/Month toggle, calendar with status dots, summary tiles, day detail sheet with a 'Request correction' action and a marker for days worked on an off day.
- **Leave:** balance cards per type, 'Apply leave' FAB, request list with status timeline (step tracker: Employee → Manager → HR).
- **Week-off:** week selector showing the baseline off day, choose the replacement day, status list.
- **Reimbursement:** list with status chips; create flow = date range → add items with camera/gallery bill → review total → submit; detail screen shows approval timeline and submitted vs approved amount per item.
- **Payslips:** month list, view/download PDF.
- **Approvals (Manager/HR/Admin):** tabs per type, card with requester, dates, amount/days, attachments, Approve/Reject with comment sheet.
- **Admin web console:** users table with search/filter, create/edit drawer, reset-password action, bulk import, locations map picker, settings, **Unassigned approvals** queue with reassign action.
- **HR web console:** payroll runs wizard (select month → review → pre-lock checks → lock → export payout sheet → mark paid → publish payslips), adjustments, balance adjustments, holiday calendar, bank-details editor, reports.

**Component rules:** reuse shared widgets (`StatusChip`, `ApprovalTimeline`, `AmountText`, `EmptyState`, `ErrorRetry`, `PrimaryButton`, `DateRangePicker`). Every list has loading skeleton, empty state and error-retry. Forms validate inline, disable submit while loading, and show server error messages. Confirm dialogs for destructive actions. Indian formatting: `₹ 1,23,456.00`, dates `DD MMM YYYY`, 12-hour time with AM/PM. Accessibility: contrast AA, semantic labels, scalable text. Localization-ready strings (English first; Bengali/Hindi later).

**Offline/poor network:** read-only cached views of last-loaded attendance, balances and payslips; **check-in never works offline** (location and time must be server-verified); show a clear retry message.

**[v2.0] Additional screens and components.** All HR/Admin screens are on the web console.

- **Admin/HR web:** Employees list (search, filters, "First login pending" indicator); employee profile page with tabs *Profile* and *Documents* (upload, categorise, view, download, edit, delete); *Import* wizard (download template → upload → dry-run result with error table and CSV error download → confirm); *Approvals overview* (filters, ageing chips, unassigned view); *Reports* with the filters of Section 7.6 and CSV/XLSX buttons; *HR dashboard* with the 12 tiles of Section 7.6 (number tiles, one distribution bar chart, one monthly trend line).
- **Android:** the Approvals tab cards and the request timeline show the age chip and current approver; *Profile* shows the user's own profile and lets them edit the emergency contact.
- New shared widget `AgeingChip` (NORMAL = muted, AGEING = Warning `#ED8B00`, OVERDUE = Danger `#C62828`; always with text, never colour alone). No new design tokens.
- All lists, forms, empty/error states and Indian formatting rules above apply unchanged.

## 12. Roadmap with acceptance criteria

The seven development phases and their v1.1 acceptance criteria are preserved word for word. **[v2.0]** additions are placed in the phase that owns the data they depend on. Timeline: Phase 1 grows by one week (profiles, import, documents) and Phase 7 by one week (HR dashboard, exports, documents hardening); Phases 2–6 absorb their small read-only reports inside the existing durations. Total 17 weeks (v1.1: 15). Every criterion below is pass/fail and must be evidenced in `docs/PROGRESS.md` (Section 18).

**Phase 0 – Foundation (week 1).** Monorepo, Docker Compose (Postgres, Redis, MinIO, Mailpit), CI, Prisma schema + seed, NestJS skeleton with config, logging, error format, Swagger; design tokens; Flutter and Next.js shells with generated API clients; `MessageGateway` stub. *Accept:* `docker compose up` runs everything; CI green; `/health` responds; seed Admin can log in.

**Added in v2.0:** create `docs/PROGRESS.md`, `docs/OPEN_QUESTIONS.md` (seeded from Section 19) and `docs/adr/`; MinIO bucket created private with encryption enabled; shared enums (`files.purpose`, document categories, ageing bands) and the shared validation schema of Section 6.1 in `packages/shared`.
*Accept (added):* `docs/PROGRESS.md`, `docs/OPEN_QUESTIONS.md` and `docs/adr/` exist and OPEN_QUESTIONS lists OQ-01 to OQ-17; an anonymous request to a bucket object returns 403.

**Phase 1 – Authentication, User Administration, Employee Profiles, Onboarding and Document Management (weeks 2–3).** Login/refresh/logout with rotation and reuse detection, CSRF on web refresh, forced password change, location consent screen, forgot/reset with OTP through `MessageGateway`, RBAC guards, Admin user CRUD + CSV import, bank-details endpoint, locations and departments, audit log. *Accept:* all roles log in on web and Android; lockout works; forgot-password response is identical for valid and invalid codes; Admin creates/edits/deactivates/deletes users; employee resets own password; tests for IDOR and role guards pass.

**Added in v2.0:** employee profile fields and field-level visibility (6.1); `GET /users` filters; `POST /users/:id/deactivate` and `/activate` with token revocation and approval re-pointing hooks (6.2); `PATCH /me/profile` for the emergency contact; CSV import with dry-run, all-or-nothing commit, error report and credentials options (6.3); employee documents upload, list, edit, delete, signed-URL download and audit (6.4); the `files` purpose rule; settings keys of Section 13. Web: Employees list, profile with Documents tab, Import wizard. Android: own profile view and emergency-contact edit.
*Accept (added):* (1) A 500-row file with errors in 12 different rows, run with `dry_run=true`, returns all 12 errors with row, column and code, and creates zero users; the same file without `dry_run` returns 422 and creates zero users; a valid file creates all rows in one transaction, every user has `must_change_password = true`, and a search of application logs and `audit_logs` finds no temporary password. (2) A manager cycle, a duplicate code in the file, an existing code and an unknown department are each reported with the correct code. (3) Manager and Employee get 403 on every `/users/:id/documents` endpoint; HR and Admin can upload, list, download, edit and delete. (4) A 5.1 MB file returns 413; an `.exe` renamed to `.pdf` is rejected by content check; a PDF over the limit is never stored. (5) `GET /files/:id/url` for a document file returns 403. (6) A `docId` of employee B requested under `/users/A/documents/` returns 404. (7) Each metadata listing, inline view, download, upload, metadata edit, delete and denied/unauthorised attempt produces exactly one audit row; audit records contain no file contents, credentials or signed URLs; the signed URL expires in ≤ 300 s. (8) Deactivation revokes refresh tokens (next refresh fails), blocks login, sets `date_of_exit` when empty and cannot be applied to the last active Admin or oneself. (9) A Manager receives only the basic fields of a direct report and 403/404 for anyone else. (10) An employee can change the emergency contact but a request to change email or phone via `/me/profile` is rejected.

**Phase 2 – Attendance and Geofencing (weeks 4–5).** Geofenced check-in/out with server verification and server-time punches, mock-location block, today/week/month views, nightly auto-mark job (holiday, week-off, leave, absent, missed check-out), non-working-day flag, HR/Admin direct correction, manager team view. *Accept:* check-in is rejected (no row written) when location is off, inaccurate, mocked or outside radius; changing the phone clock does not change the stored punch time; weekly and monthly views match DB; HR can fix a missed check-out; unit tests for Haversine and thresholds.

**Added in v2.0:** `GET /reports/attendance/monthly-summary` and `/reports/attendance/department-wise` with CSV/XLSX export (7.6) and the XLSX library ADR; `NOT_EMPLOYED_ON_DATE` check on punches (7.1 note).
*Accept (added):* (1) For the seed dataset, each employee's monthly-summary counts equal the aggregation of `GET /attendance?from&to` for the same month and the department-wise totals equal the sum of their employees; (2) `attendance_pct` matches the Section 7.6 formula on three hand-computed cases (including a month with leave and a holiday); (3) a punch before `date_of_joining` or after `date_of_exit` returns `NOT_EMPLOYED_ON_DATE` and writes no row; (4) a Manager's report contains only direct reports even when `user_id` of a non-report is sent; (5) CSV export neutralises a cell starting with `=` and writes one `REPORT_EXPORTED` audit row.

**Phase 3 – Approval Engine, Leave and Attendance Corrections (weeks 6–8).** Generic approvals with assignee resolution, self-approval rule, reassign and unassigned queue; leave types/balances/holidays/accrual; apply/cancel/revoke with cross-year allocation; Manager → HR flow; employee attendance-correction requests (Manager → HR); notifications and FCM. *Accept:* balance changes exactly per Section 7.2 (including a 30 Dec–2 Jan request); concurrent applications cannot overspend a balance; overlap and insufficient-balance validation; attendance shows `LEAVE` after final approval; manager cannot approve non-reports; an HR user's own request goes to Admin; changing a manager re-points pending steps; approved correction updates attendance.

**Added in v2.0:** approval ageing, `activated_at`, `last_action_at`, current approver, unassigned reasons, history and `GET /approvals/overview` (8.1); regularisation summary, leave calendar and leave utilisation (7.6). Ageing chip and approver display on Android and web.
*Accept (added):* (1) `activated_at` of step 2 equals the step 1 decision time, and a reassignment does not change `activated_at` but does change `last_action_at`; (2) with defaults, a request pending 47 h is NORMAL, 48 h AGEING and 120 h OVERDUE; (3) `GET /approvals/:id` shows the full history including a reassignment, built from audit rows; (4) an Admin sees an approval whose manager was deactivated in the Unassigned queue with reason `APPROVER_DEACTIVATED` and its age; (5) `GET /approvals/overview` returns 403 for Employee and Manager and never contains leave reasons; (6) leave calendar for a Manager contains only direct reports and never reasons or attachments; (7) leave utilisation reproduces the Section 5 `available` formula and `utilisation_pct` for a 30 Dec–2 Jan request split across years; (8) regularisation summary counts for a month equal the rows in `attendance_corrections` and the `ATTENDANCE_CORRECTED` audit entries.

**Phase 4 – Week-off Management (week 9).** Baseline weekly off per user, swap requests, HR approval, assignment, attendance integration. *Accept:* one active request per week, notice enforced; approved swap shows the new day as `WEEKOFF` and the baseline day as working; both are excluded from leave day counts.

**Added in v2.0:** none beyond using the shared engine; week-off approvals automatically gain ageing and overview support.
*Accept (added):* pending week-off requests appear in `GET /approvals/overview` with age and current approver (HR role pool).

**Phase 5 – Reimbursement Management (weeks 10–11).** Draft/items/bill upload, submit, Manager → Admin approval, approved-amount reduction with remark, mark paid (single and bulk, HR and Admin), duplicate-bill flag. *Accept:* full status flow works on Android and web; `original_amount` never changes; paid claims are immutable; signed-URL bill viewing works.

**Added in v2.0:** category-wise expense report and approved-versus-paid summary (7.6).
*Accept (added):* (1) for the seed dataset, the sum of per-category `approved_amount` equals the sum of `total_approved` of the included claims and the paid figure equals the sum of `paid_amount`; (2) DRAFT, REJECTED and CANCELLED claims never appear; (3) a claim paid through payroll shows route "payroll" and is not double counted; (4) all figures are integer paise in JSON and exact in CSV/XLSX.

**Phase 6 – Payroll, Bank Payout Sheet and Payslips (weeks 12–14).** Versioned salary structures, payroll run wizard, paid-day and proration engine, adjustments, pre-lock checks, lock with snapshots, optional reimbursement inclusion, bank CSV exporter with validation report, mark paid, payslip PDFs, employee download. *Accept:* worked examples in `docs/payroll-examples.md` (joiner mid-month, leaver, half-day leave plus half-day attendance, unpaid leave, adjustment from a locked month) reproduce to the paise; sum of net pay = payout sheet total; invalid bank details are reported before export; locked runs cannot be edited; a reimbursement included in payroll cannot also be marked paid manually; employees see only their own payslips.

**Added in v2.0:** payroll summary report with department-wise totals (total gross, total deductions, total net payable); payroll scope and item-total clarifications (7.5).
*Accept (added):* (1) summary totals equal the sums stored on the run's `payroll_items` to the paise, and `net_pay = gross − total_deductions + reimbursements_added` holds for every item; (2) a leaver deactivated after their last working day is included in that month's run; (3) an Admin calling the summary gets aggregates and no per-employee data; (4) a DRAFT run's summary is labelled provisional.

**Phase 7 – Reports, HR Dashboard, Security Hardening and Production Release (weeks 15–17).** Reports and exports, performance and security pass, backups, Play Store release build (internal testing track), production deploy, user guide. *Accept:* E2E suite green; load test with 500 concurrent users meets p95 < 500 ms on read APIs; OWASP checklist done; signed AAB generated.

**Added in v2.0:** HR dashboard (12 tiles, filters), the read-only v1.1 detail reports, export hardening, approvals overview in the dashboard, and a security pass that includes employee documents, import and exports.
*Accept (added):* (1) tiles 1–3 satisfy total = active + inactive; (2) tiles 4–6 plus "not working today" equal the employed ACTIVE users for the date, on a seed day containing a holiday, a week-off, a full-day leave and a half-day leave; (3) tile 10 equals the row count of `GET /approvals/overview` and its ageing split sums to the total; (4) tile 11 equals the payroll run totals and tile 12 equals the reimbursement summary to the paise; (5) tile 7 equals the monthly-summary figure for the same range; (6) Employee and Manager get 403 on the dashboard; (7) dashboard and report endpoints meet the same p95 < 500 ms target on the 500-user load test; (8) OWASP checklist items for file upload, IDOR on documents and CSV injection pass; (9) every Section 2.1 row has a passing negative test.

**Phase dependencies [v2.0].** Phase 1 needs Phase 0. Phase 2 needs Phase 1 (users, locations, departments). Phase 3 needs Phase 2 (attendance classification) and the approval engine it builds. Phase 4 needs Phase 3 (engine, attendance). Phase 5 needs Phase 3 (engine) and Phase 1 (files). Phase 6 needs Phases 2–5 (attendance, leave, week-off, reimbursements). Phase 7 needs all earlier phases because the dashboard reads their data. Reports are built in the phase that owns their source data (Section 7.6 catalogue).

## 13. Default decisions and settings (override via `settings`)

| Setting key | Default |
| --- | --- |
| `geofence_radius_m` (per location) | 100 |
| `max_accuracy_m` | 50 |
| `full_day_minutes` / `half_day_minutes` | 480 / 240 |
| `allow_web_attendance` | true |
| `require_play_integrity` | false |
| `company_time_zone` | Asia/Kolkata |
| `default_weekly_off_day` | Sunday |
| `weekly_offs_per_week` / `min_notice_days` | 1 / 1 |
| `add_reimbursement_to_payroll` | false |
| `payroll_day_divisor` | calendar days in the month |
| `payroll_rounding` | round half up, per component, in paise |
| `approval_ageing_warn_days` / `approval_ageing_overdue_days` **[v2.0]** | 2 / 5 |
| `employee_document_max_mb` **[v2.0]** | 5 |
| `employee_document_allowed_mime` **[v2.0]** | `application/pdf`, `image/jpeg`, `image/png` |
| `signed_url_ttl_seconds` **[v2.0]** | 300 (maximum; applies to bills, payslips and documents) |
| `user_import_max_rows` **[v2.0]** | 500 |
| `report_max_range_days` / `report_export_max_rows` **[v2.0]** | 366 / 50000 |

Other defaults:

- Single check-in/out pair per day.
- Leave types seeded (all `ANNUAL`): Casual (12), Sick (12), Earned (15), Loss of Pay (unpaid, not quota-limited). Carry-forward cap 0 unless HR sets it.
- Reimbursement categories: Travel, Food, Accommodation, Fuel, Other; max bill size 5 MB.
- Payslip numbers `PS-YYYYMM-<employee_code>`; claim numbers `RB-YYYYMM-####`.
- Notifications: in-app + push; email/SMS only for OTP, temporary passwords and payslip published.
- Statutory deductions (PF, ESI, PT, TDS) are configurable fields per employee; the system does not auto-compute statutory slabs in v1 – HR enters them.
- **[v2.0]** Employee document categories: Identity, Address proof, Educational certificate, Employment agreement, Joining document, Other.
- **[v2.0]** Dashboard defaults: date range = current month to date; monthly trend = last 6 months.

## 14. Definition of done (every feature)

1. Migration + Prisma model updated. 2. DTO validation and OpenAPI annotated. 3. RBAC and ownership checks. 4. Unit tests for business rules and e2e tests for the happy path and main failures. 5. Android and web UI built to Section 11 (HR/Admin console screens are web-only). 6. Audit log and notifications wired. 7. Settings read from `settings`, nothing hard-coded. 8. `docs/PROGRESS.md` updated. **[v2.0]** 9. The phase-completion procedure of Section 18 is satisfied before a phase is declared done.

## 15. Cross-module decisions (these override any other section on conflict)

1. One company time zone; company-local date boundaries govern attendance, payroll months, leave and week-off dates and scheduled jobs. No overnight shifts.
2. Nobody approves their own request; there is no implicit approval. Items with no eligible approver wait in the Admin's Unassigned queue (Section 8).
3. Server time and server-side checks are the authority for attendance. Client data is never trusted for time, balance, amount or status.
4. Payroll paid-day and amount rules are exactly those in Section 7.5. Locked payroll is immutable; every later correction flows through `payroll_adjustments` into the next unlocked run.
5. A reimbursement is paid exactly once: either manually (HR/Admin) or through payroll, never both.
6. Calendar classification (`LEAVE`, `WEEKOFF`, `HOLIDAY`) wins over punches for payroll; punches on those days are recorded and flagged, not paid extra in v1.
7. Week-off requests are swaps of the baseline weekly off, not additional off days.
8. **[v2.0]** **Employment period governs date-based logic.** Attendance rows, punches, leave days, accrual and payroll all use the period from `date_of_joining` to `date_of_exit`. Payroll scope is "employed in the month", regardless of `status` or `deleted_at` (7.5, clarification 1). Deactivating or deleting a user never removes them from payroll for months they worked.
9. **[v2.0]** **Net pay is `gross − total_deductions + reimbursements_added`**, and the payout sheet amount is `net_pay`. This does not weaken "a reimbursement is paid exactly once".
10. **[v2.0]** **Employee documents are reachable only through the guarded `/users/:id/documents` endpoints**, restricted to HR and Admin. Every successful metadata listing, view, download, upload, modification and deletion, and every denied/unauthorised attempt is audited; audit logs exclude file contents, credentials and signed URLs. The generic files endpoint never serves them.
11. **[v2.0]** **Reports are read-only views of source tables.** They never change state, never recompute payroll, and reconcile to the source to the paise. "Today" figures on the dashboard are live and provisional; the nightly job writes the final classification.
12. **[v2.0]** **Approval ageing is informational.** It never approves, escalates or reassigns. There is still exactly one approval engine; history is derived from approval steps and audit logs.
13. **[v2.0]** **Sensitive employee data** (emergency contact, exit reason, bank details, documents) is visible only as set in Section 2.1.

**Changes in v1.1:** corrections moved before payroll with HR direct correction; swap model for week-off; full payroll math, adjustments, snapshots and pre-lock checks; approver resolution, reassignment and unassigned queue; reimbursement–payroll link and separate original/approved amounts; attendance schema aligned with rules and server-time authority; message gateway, CSRF, token reuse detection and row-level locking; leave status enums, accrual frequency and cross-year allocation; generic location chip text; section references fixed.

**Changes in v2.0:** see `HRMS_MVP_Change_Log_v2.0.md`; summary: employee profiles and onboarding inside User Administration, CSV import with validation and error reporting, activation/deactivation endpoints, basic employee documents, approval ageing/history/overview, HR dashboard and module reports, payroll scope and net-pay clarifications, new Sections 17–19 and Appendix A, timeline 15 → 17 weeks.

## 16. Out of scope for v2.0 MVP

Not built, not stubbed, and no schema prepared for them:

- Recruitment Management System and Applicant Tracking System.
- Performance management.
- Biometric attendance integration.
- Advanced shift rostering (overnight shifts remain unsupported, Section 4).
- AI-powered HR analytics and any AI chatbot.
- Automated statutory tax calculation (PF, ESI, PT and TDS stay HR-entered, Section 13).
- Multi-company tenancy.
- iOS application (Flutter code stays iOS-ready).
- Automated document OCR and verification, and document expiry workflows.
- Complex employee engagement modules.
- Comp-off or overtime pay; bulk bank file for reimbursements (v1.1).

Where each item may eventually go is in Section 17. Adding any of them needs a new version of this document.

## 17. MVP scope and release boundaries **[v2.0]**

### 17.1 MVP Must Have

Everything below is required for the first commercially usable release. If it is not on this list and not elsewhere in Sections 1–15, it is not MVP.

| Area | Must-have functionality | Phase |
| --- | --- | --- |
| Foundation | Monorepo, Docker Compose, CI, seed Admin, design tokens, docs scaffolding | 0 |
| Authentication | Employee-code login, lockout, refresh rotation with reuse detection, forced first-login password change, OTP password reset, location consent, RBAC | 1 |
| User administration | Employee profiles, department, designation, reporting manager, joining/exit information, employment status, contact and emergency-contact details, activate/deactivate, bank details, locations, departments | 1 |
| Onboarding | Admin creation (form and CSV), CSV import with validation and error reporting, first-login flow | 1 |
| Employee documents | Upload, secure storage, categories, name and upload date, role-restricted view/download by HR/Admin, audit of all access | 1 |
| Attendance | Geofenced, server-verified check-in/out, nightly marking, corrections, HR direct correction, monthly and department-wise summaries | 2 |
| Approval engine | One shared engine, assignee resolution, self-approval rule, reassign, Unassigned queue, ageing, history, overview | 3 |
| Leave | Types, balances, accrual, cross-year allocation, two-level approval, calendar, utilisation summary; regularisation summary | 3 |
| Week-off | Swap model with HR approval | 4 |
| Reimbursement | Claims with bills, two-level approval, approved amounts, mark paid, category and approved-vs-paid reports | 5 |
| Payroll | Salary structures, runs, adjustments, pre-lock checks, lock, bank payout sheet, payslips, payroll summaries | 6 |
| Reports and dashboard | The 12-tile HR dashboard, filters, CSV/XLSX exports | 7 |
| Notifications | In-app, FCM push, email/SMS for OTP, temporary passwords and payslip published | 3 onward |
| Audit and security | Append-only audit log, encrypted bank data, secure file access, backups | all |
| Release | Performance and security pass, Play Store internal track, production deploy, user guide | 7 |

### 17.2 Post-MVP (next release candidates)

- Advanced document management: expiry dates, reminders, versioning, employee self-upload.
- Advanced analytics beyond the fixed dashboard (custom reports, scheduled reports).
- Shift management (basic shifts before any rostering).
- Advanced notification preferences.
- Additional employee self-service (for example self-edit of contact details with verification, viewing own documents).
- Bulk update of employees by CSV (MVP import only creates users).

### 17.3 Future Enterprise

- Multi-company tenancy.
- Recruitment and applicant tracking.
- Performance management.
- Biometric integrations.
- AI-powered HR features, including analytics and chatbot.
- Advanced workforce planning and advanced shift rostering.
- Also excluded today and unscheduled: automated statutory tax calculation, iOS application, document OCR and verification, complex employee engagement modules.

### 17.4 Scope rule

Mandatory MVP features (17.1) are never traded away to fit time without a project-owner decision recorded in `docs/OPEN_QUESTIONS.md`. Post-MVP and Future items are never started inside an MVP phase, even if they look small.

## 18. Development governance for AI coding agents **[v2.0]**

These rules are mandatory for every phase and every agent. They apply on top of Section 0 and Section 14.

### 18.1 Phase procedure (in this order)

1. **Read** this complete master roadmap, including Sections 15, 17 and 19.
2. **Inspect** the existing repository (structure, Prisma schema, migrations, modules, tests, CI, `docs/`).
3. **Check the current implementation** against the phase scope.
4. **Identify** completed, incomplete and missing functionality; write this down.
5. **Prepare an implementation plan** (`docs/plans/phase-N.md`): items, files and migrations touched, tests, risks, open questions. Do not start coding before it exists.
6. **Implement only the approved scope** of the phase (Section 12 plus Sections 5–11 and 13–15).
7. **Run database migrations** on a clean database and on a copy of the previous phase's database. Never against production.
8. **Execute unit tests.**
9. **Execute integration tests** (modules with a real PostgreSQL and Redis from Docker Compose).
10. **Execute API tests** (every new or changed endpoint against the OpenAPI spec, including error codes).
11. **Verify Android functionality** for the phase's screens (build, run, walk the flows; HR/Admin consoles are exempt).
12. **Verify web functionality** the same way.
13. **Verify permissions and security**: the role matrix of Section 2.1 and the endpoint roles of Section 9, positive and negative, including ownership/IDOR and the Section 10 rules.
14. **Update documentation** (OpenAPI, this roadmap's status where the phase changes facts, ADRs, user-facing text).
15. **Update `docs/PROGRESS.md`**.

### 18.2 A phase is complete only when

- Every acceptance criterion of the phase in Section 12 passes, each with recorded evidence in `docs/PROGRESS.md` (test name or command output, and for UI a short note of what was exercised).
- The Definition of Done (Section 14) holds for every feature of the phase.
- Writing code, passing a subset of tests, or "works on my machine" never counts. If a criterion cannot pass, the phase stays open and the reason goes into PROGRESS.md and OPEN_QUESTIONS.md.

### 18.3 Never silently

Never, without a recorded decision from the project owner:

- change business rules,
- change the database architecture (tables, relationships, constraints) beyond the approved scope,
- remove existing features,
- change API contracts (paths, fields, status codes, error codes),
- introduce new dependencies,
- modify production data,
- skip tests.

If a change of this kind seems necessary: stop, describe it in `docs/OPEN_QUESTIONS.md` (what, why, options, impact), keep working on unaffected items, and use the default stated in this document until the owner decides.

### 18.4 Testing and migration rules

- Each business rule in Sections 7 and 8 has a unit test; each new endpoint has an integration or API test for the happy path and the main failures; each permission has a negative test.
- Migrations are forward-only and reviewed. Never edit an already applied migration; add a new one. Destructive changes (drop, type change) need an ADR.
- Money is integer paise, timestamps UTC, dates company-local (Section 4). No floats for money anywhere, including reports and exports.
- Seeds must be idempotent. Test data never contains real employee data.
- CI (lint, test, build) must be green on the final commit of a phase.

### 18.5 Dependencies and scope control

- Adding a library requires an ADR in `docs/adr/` (need, alternatives, licence, maintenance, size) approved by the project owner before installation. The only dependency already anticipated by this document is one XLSX library (Section 3 note).
- No refactoring, renaming or "improvements" outside the approved scope. Ideas go to OPEN_QUESTIONS.md as proposals.
- No code for Post-MVP, Future Enterprise or excluded items (Sections 16–17).

### 18.6 `docs/PROGRESS.md` format

```
# Progress
## Current phase: N – <name>   Status: NOT STARTED | IN PROGRESS | COMPLETE
### Done            (item – commit/PR)
### In progress     (item – what remains)
### Not started
### Known gaps      (item – impact – ticket/OQ id)
### Acceptance criteria   (criterion – PASS/FAIL – evidence)
### Decisions taken  (date – decision – who approved)
### Handoff notes for the next agent
```

### 18.7 `docs/OPEN_QUESTIONS.md` format

One entry per question: ID, date, phase, question, options considered, default used meanwhile, impact if the default is wrong, status (OPEN, DECIDED with date and decision). Section 19 seeds the file.

### 18.8 Conflicts and ambiguity

If two parts of this document conflict, apply the precedence stated at the top (Section 15 first), record the conflict in OPEN_QUESTIONS.md, and do not "split the difference". If the repository already contains behaviour that contradicts this document, this document wins; report the gap in PROGRESS.md rather than silently deleting working code.

## 19. Open questions **[v2.0]**

These are decisions the document could not settle without inventing business rules. The default is applied until the project owner decides; each default is chosen to be the safer or smaller option. Copy this table into `docs/OPEN_QUESTIONS.md` in Phase 0.

| ID | Question | Default applied | Affects |
| --- | --- | --- | --- |
| OQ-01 | Is emergency-contact information an approved MVP requirement? | Included as three optional fields; if rejected, drop the fields and CSV columns | 6.1, Phase 1 |
| OQ-02 | Is an employment type (for example permanent, contract, probation) needed? | Not stored. "Employment status" means ACTIVE/INACTIVE plus joining and exit dates | 6.1 |
| OQ-03 | Designation as a managed list or free text? | Free text, ≤ 100 characters | 6.1, import |
| OQ-04 | May HR edit profile fields (designation, contact, dates)? | No. HR is read-only on profiles, keeps bank details and documents | 2.1, 6.1 |
| OQ-05 | May Admin see payroll aggregates? | Yes, aggregates only (dashboard and payroll summary). Per-employee payroll stays HR-only as in v1.1 | 2.1, 7.6 |
| OQ-06 | May employees view their own documents, and should some categories (for example employment agreements) be Admin-only? | Employees cannot view documents; HR and Admin see all categories | 6.4 |
| OQ-07 | What happens to pending requests of an employee who is deactivated? | Left unchanged; approvers may still decide | 6.2, 8 |
| OQ-08 | Employee code format and rule that it is immutable | `^[A-Z0-9][A-Z0-9_-]{2,19}$`, immutable, unique including deleted users | 6.1 |
| OQ-09 | Email uniqueness and phone normalisation | Email unique (case-insensitive, non-deleted users); phone normalised to E.164 with +91 default | 6.1 |
| OQ-10 | Automatically deactivate users after their exit date? | No; Admin deactivates manually | 6.2 |
| OQ-11 | Retention and purge of employee documents and exports | **Unresolved—project-owner approval required before production.** Until an approved schedule exists, soft delete only, deny ordinary access to deleted records, and disable automated permanent purge. Do not treat indefinite retention as an approved policy or infer a statutory period. | 6.4, 10 |
| OQ-12 | Payroll edge cases: confirm the net-pay formula; employee in scope with no effective salary structure; negative net pay; and the proposed `PAID_DAYS` adjustment valuation for post-lock corrections | Net-pay formula and blocking treatment as in 7.5; negative net is never exported. The `PAID_DAYS` rules in 7.5 clarification 3 are the proposed implementation default and require project-owner sign-off before Phase 6; until approved, post-lock `PAID_DAYS` carry-forward is blocked rather than guessed. | 7.5, Phase 6 |
| OQ-13 | Approval ageing thresholds | 2 days (ageing) and 5 days (overdue), elapsed calendar time | 8.1 |
| OQ-14 | Attendance percentage formula | As in 7.6 (leave, week-off and holidays excluded from the denominator) | 7.6 |
| OQ-15 | Which XLSX library | Decided by ADR in Phase 2 | 3, 7.6 |
| OQ-16 | Are department and primary location mandatory at user creation? | Yes (attendance needs a location), for form and import alike | 6.1, 6.3 |
| OQ-17 | Reject punches outside the employment period? | Yes, `NOT_EMPLOYED_ON_DATE` | 7.1, 15 |

## Appendix A. Consistency review record **[v2.0]**

### A.1 Conflicts and gaps found in v1.1 and how they were resolved

| ID | Finding | Resolution |
| --- | --- | --- |
| R-1 | Section 7.5 says a run covers "every active employee", but Phase 6 requires a leaver example and Section 6 deactivates leavers | Payroll scope is "employed in the month" regardless of status or deletion (7.5 clarification 1, Section 15 item 8) |
| R-2 | `payroll_items` has `gross`, `total_deductions`, `reimbursements_added`, `net_pay` but no formula tying them together, while the payout sheet total must equal net pay | `net_pay = gross − total_deductions + reimbursements_added` (7.5 clarification 2, Section 15 item 9; confirm OQ-12) |
| R-3 | A dashboard "today's absent" cannot come from attendance rows, because the nightly job writes absence only after the day ends | Live, provisional bucket with fixed precedence (7.6); final classification unchanged |
| R-4 | Generic `GET /files/:id/url` would be a second access path to confidential documents | Refused for `EMPLOYEE_DOCUMENT`; one guarded path (6.4, Section 15 item 10) |
| R-5 | Reassignment overwrites `assignee_id`, so reassignment history would be lost | History derived from audit rows keyed on the approval (8.1); no new table |
| R-6 | Section 6 forbids deleting the last Admin but not deactivating them, which locks everyone out | Same protection extended to deactivation (6.2) |
| R-7 | The approval engine is used everywhere but missing from the Section 4 module list | `approvals` listed explicitly |
| R-8 | Phase 7 held all reports, but some depend on data from earlier phases only (regularisation needs corrections, payroll needs runs) | Each report is built in the phase that owns its data; the dashboard stays in Phase 7 |
| R-9 | Nightly job and leave rules use joining/exit dates, but punches outside them were undefined | Rejected with `NOT_EMPLOYED_ON_DATE` (7.1 note; confirm OQ-17) |
| R-10 | `files.purpose` was an undefined free value | Enumerated (Section 5) |

### A.2 Checks performed

| Check | Result |
| --- | --- |
| Section numbering 0–19, subsections 6.1–6.4, 7.6, 8.1, 17.x, 18.x | Consistent; 0–16 unchanged from v1.1 |
| Cross-references (Sections 2.1, 5, 6.x, 7.x, 8.1, 12, 15, 17, 18, 19, OQ ids) | Every reference resolves; OQ-01 to OQ-17 exist in Section 19 |
| Database ↔ API | Every new field and table in Section 5 has an endpoint in Section 9 and a phase in Section 12; every new endpoint has a role in Section 2.1 and an audit rule |
| Roles and permissions | Section 2 and 2.1 agree; Manager scope is direct reports everywhere; documents are HR/Admin only |
| Approval workflow | Step configuration table unchanged; self-approval, skip, re-point and reassign rules untouched; ageing is informational only |
| Payroll calculations | Section 7.5 paid-day rules and rounding unchanged; clarifications R-1, R-2 added; reports read stored values |
| Attendance rules | Strict location verification, server time, single punch pair and nightly job unchanged; only the employment-period check was added |
| Leave balances | `available` formula, accrual, cross-year allocation unchanged; utilisation report uses the same terms |
| Reimbursement payment rule | "Paid exactly once" unchanged and reinforced; report shows payment route |
| Security | New file, import and export surfaces covered in Sections 6.3, 6.4, 10 and tests in Phase 1 and 7 |
| Phase dependencies and acceptance criteria | All v1.1 criteria preserved; all new criteria measurable and listed per phase |
| Section 15 | All seven v1.1 decisions retained verbatim; items 8–13 added without weakening any |
| Technology stack | Unchanged. One XLSX library to be chosen by ADR (already implied by v1.1 export requirement) |
