# Phase 1 Implementation Plan — Authentication, User Administration, Employee Profiles, Onboarding and Document Management

**Status:** APPROVED (Project Owner Approved 2026-12-21; ADR-0004 ACCEPTED 2026-12-21)  
**Target Phase:** Phase 1 — Authentication, User Administration, Employee Profiles, Onboarding & Document Management (Weeks 2–3)  
**Governing Specification:** `HRMS_MVP_Master_Roadmap_v2.0.md` (Sections 0, 2, 2.1, 3, 4, 5, 6, 6.1–6.4, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19)  
**Accepted ADRs Respected:** `ADR-0001-monorepo-tooling.md`, `ADR-0002-security-crypto.md`, `ADR-0003-infra-adapters.md`  
**Phase 0 Baseline:** Complete (`docs/PROGRESS.md`, `apps/api`, `apps/web`, `apps/mobile`, `packages/shared`, `0001_init` migration)

---

## 1. Objective & Scope Boundary

Phase 1 delivers complete server-enforced authentication, session security, role-based access control (RBAC), Admin user administration, onboarding lifecycle, CSV bulk import, field-level employee profiles, HR/Admin bank-details encryption, secure employee document management, organization master setup (`locations`, `departments`, `settings`, `audit-logs`), and corresponding Web and Android UI flows.

### Strictly In Scope (Roadmap Section 12 — Phase 1)
1. **Authentication & Session Security (`auth` module):**
   - `employee_code` + `password` login with `argon2id` verification, 5-attempt / 15-minute account lockout, generic error message (`Invalid employee code or password`), blocking inactive/soft-deleted users.
   - 15-minute JWT access tokens + 30-day rotating refresh tokens (`refresh_tokens`) with `family_id` reuse detection (revoking entire token family on reuse).
   - Web session: `httpOnly`, `Secure` (over HTTPS / `NODE_ENV=production`), `SameSite=Strict` refresh cookie + double-submit CSRF token validation on `/auth/refresh` and `/auth/logout`.
   - Mobile session: access and refresh tokens stored in `flutter_secure_storage`.
   - Forced password change on first login (`must_change_password = true`) and logged-in `change-password` (old password required, revokes other refresh tokens).
   - First-login foreground location collection privacy & consent flow (`location_consent_at`).
   - Self-service OTP password reset (`forgot-password` → `verify-otp` → `reset-password`): identical generic response for valid/invalid employee codes, 6-digit OTP via `MessageGateway`, 10-minute expiry, max 3 verification attempts, Redis rate limiting per employee code and per IP, revokes all refresh tokens on reset.
2. **RBAC, Reporting-Line & Ownership Guards (`common/guards`):**
   - Server-side enforcement of Section 2, Section 2.1, and Section 9 roles across every controller/route, plus ownership (`:id`, `:docId`) and reporting-line (`manager_id`) checks to prevent IDOR.
3. **User Administration, Employee Profiles & Onboarding Lifecycle (`users` module):**
   - User CRUD (`GET /users` with `q, status, department_id, manager_id, location_id` filters & `firstLoginPending` indicator, `POST /users`, `GET /users/:id`, `PATCH /users/:id` without `status`, `DELETE /users/:id` soft delete).
   - Dedicated lifecycle endpoints: `POST /users/:id/deactivate` (defaults `date_of_exit` to company-local today if empty, revokes refresh tokens & FCM token, triggers approval re-pointing/unassign hook) and `POST /users/:id/activate`.
   - Self/Admin safety rules: Admin cannot delete or deactivate themselves or the last active Admin.
   - Admin password reset (`POST /users/:id/reset-password`) returning temporary password once (never logged/stored in plain text) and optionally sending via `MessageGateway`.
   - Field-level profile visibility (Section 6.1): `GET /me`, `PATCH /me/profile` (emergency contact only; rejects email/phone), `PUT /me/device-token`; Manager direct-reports basic profile only; HR/Admin full profile with bank account masked to last 4 digits.
   - HR/Admin encrypted bank details (`PATCH /users/:id/bank-details`, AES-256-GCM via `node:crypto`, `BANK_ENCRYPTION_KEY` from env/secret store, audit-logged, employee notified).
   - Shared validation schema in `packages/shared` (Section 6.1) enforced across API, CSV import, and Web forms.
   - **CSV Bulk Import:** `POST /users/import` (`dry_run`, `format=csv` formula-neutralised error report, `send_credentials`, `return_credentials`) and `GET /users/import/template`; all-or-nothing transaction, max `user_import_max_rows` (500) & 2 MB, cycle detection, single-pass error reporting with exact error codes.
4. **Employee Documents & Guarded File Access (`users/documents` + `files` modules):**
   - `employee_documents` CRUD + download (`GET`, `POST`, `PATCH`, `DELETE`, `GET .../download?disposition=inline|attachment`) restricted strictly to HR and Admin.
   - Content-type magic-byte validation (`PDF`, `JPG`, `PNG` only), size `<= employee_document_max_mb` (5 MB → HTTP 413 `DOCUMENT_TOO_LARGE`), `VirusScanner` hook, `sha256`, sanitised original filename metadata, non-guessable S3 keys (`employee-documents/<user_id>/<uuid>`), private encrypted MinIO/S3 bucket, signed URL TTL `<= 300s`.
   - Single guarded path: `GET /api/v1/files/:id/url` strictly returns `403` for `purpose = EMPLOYEE_DOCUMENT` (and logs `DOCUMENT_ACCESS_DENIED`).
   - Full audit logging (`DOCUMENT_LISTED`, `DOCUMENT_UPLOADED`, `DOCUMENT_UPDATED`, `DOCUMENT_ACCESSED`, `DOCUMENT_DELETED`, `DOCUMENT_ACCESS_DENIED`) excluding file contents, credentials, and signed URLs.
5. **Organization Master Setup, Notifications, Settings & Audit Logs:**
   - `org` module: `/locations` and `/departments` CRUD (Admin write; HR/authenticated read).
   - `settings` module: `/settings` read/update (Admin) seeded with all Section 13 keys.
   - `notifications` module (foundation for Phase 1 email/phone/bank-change in-app notifications; FCM push integration expands in Phase 3).
   - `audit` module: append-only `AuditService` (`before`/`after`, actor, IP, device, correlation ID) and `/audit-logs` (Admin read).
6. **UI Consistency (Web & Android per Section 11):**
   - Shared UI design system (`#1F4EA3`, `#163A7A`, `#16A394`, `#2E7D32`, `#ED8B00`, `#C62828`, `#F6F8FB`, `#FFFFFF`, `#1B2430`, `#5E6B7A`, `#E1E6EE`, Inter/Roboto, 4/8/16/24 spacing, 12px card / 8px control radii, ≥48dp/48px touch targets, light theme, Indian date formatting `DD MMM YYYY`).
   - Shared components built/standardized on both Web and Android: `StatusChip`, `EmptyState`, `ErrorRetry`, `PrimaryButton`, loading skeletons, inline form validation, destructive confirm dialogs.
   - **Web (Next.js):** Login, Forced Password Change, Forgot/Reset Password, Location Consent gate, Admin/HR Users list (search, filters, `"First login pending"` indicator), Create/Edit User drawer, Employee Profile page (*Profile* & *Documents* tabs, bank-details editor), CSV Import wizard, Locations (map/coordinate picker + radius), Departments, Settings, Audit Logs, My Profile (emergency contact edit + change password).
   - **Android (Flutter):** Login (Employee Code + show/hide Password + Forgot password), Forced Password Change, Location Consent screen, 5-tab Bottom Navigation shell (*Home, Attendance, Leave, Requests, Profile*, plus conditional *Approvals* tab for Manager/HR/Admin), Profile screen (own full profile, emergency-contact edit, Change Password, Logout), Manager Direct Reports basic profile view.

### Strictly Out of Scope for Phase 1 (Deferred to Phases 2–7 / Section 16–17)
- Attendance check-in/out, nightly job, and attendance reports (Phase 2).
- Approval engine tables/workflows, leave, week-off, reimbursements, payroll, payslips, HR dashboard (Phases 3–7).
- Post-MVP items (`OQ-01`..`OQ-17` post-MVP alternatives: document expiry/versioning, employee self-upload/self-view of documents, CSV bulk update, shift management, advanced analytics).

---

## 2. Unresolved Open Questions & Dependency Analysis (Section 19)

None of the Open Questions block Phase 1 development because Roadmap Section 19 supplies explicit defaults for every item. However, reversing high-impact defaults later causes rework:

| OQ ID | Question | Default Applied in Phase 1 | Genuine Blocker? | Impact / Governance Action |
| --- | --- | --- | --- | --- |
| **OQ-01** | Emergency-contact information in MVP? | Included (`emergency_contact_*` nullable fields, `PATCH /me/profile`, CSV columns). | **No** (default applied) | Highlight to project owner early: removing later drops 3 columns/fields. |
| **OQ-02** | Employment type field needed? | Not stored; `ACTIVE`/`INACTIVE` + joining/exit dates. | **No** | Defer; do not add unrequested columns. |
| **OQ-03** | Designation managed list vs free text? | Free text `<= 100` chars. | **No** | Defer. |
| **OQ-04** | May HR edit profile fields? | No; HR is read-only on profile fields, keeps bank details & documents. | **No** (default applied) | Highlight to project owner early; changing affects RBAC guards & negative tests. |
| **OQ-06** | May employees view own documents / Admin-only categories? | Employees cannot view documents; HR & Admin see all 6 categories. | **No** (default applied) | Highlight to project owner early; Post-MVP candidate in Section 17.2. |
| **OQ-07** | Pending requests of deactivated users? | Left unchanged. | **No** | Deactivation hook in Phase 1 leaves requester's own requests untouched; Phase 3 builds approval tables. |
| **OQ-08** | Employee code format & immutability? | `^[A-Z0-9][A-Z0-9_-]{2,19}$`, immutable, unique incl. soft-deleted users. | **No** | Already enforced in `0001_init` (`users.employee_code` UNIQUE) & `packages/shared`. |
| **OQ-09** | Email uniqueness & phone E.164 normalization? | Email unique case-insensitively among `deleted_at IS NULL`; phone `+91` default E.164. | **No** | Already enforced in `0001_init` (`users_email_active_uq`) & `packages/shared`. |
| **OQ-10** | Auto-deactivate on exit date? | No; Admin deactivates manually. | **No** | No cron job built. |
| **OQ-11** | Document & export retention/purge schedule? | Soft delete only; ordinary access denied on deleted records; S3 object retained; automated purge disabled. | **No for Phase 1** (**Blocker before Production Launch**) | Kept `OPEN` in `docs/OPEN_QUESTIONS.md`; no permanent S3 purge implemented. |
| **OQ-16** | Department & primary location mandatory on user creation? | Yes (form and CSV import alike). | **No** | Enforced in `packages/shared` & CSV import. |

---

## 3. Dependency & ADR Requirements (Section 18.5)

All Phase 0 accepted ADRs (`ADR-0001`, `ADR-0002`, `ADR-0003`) remain intact. No technology stack substitution is made.

Before running `pnpm install` for Phase 1, one new ADR (**`docs/adr/ADR-0004-phase1-http-upload-csv.md`**) must be authored and approved by the project owner for the following small supporting packages:

| Package | Workspace | Purpose | Why Needed / Alternative | ADR Required? |
| --- | --- | --- | --- | --- |
| `cookie-parser` + `@types/cookie-parser` | `apps/api` | Parse `httpOnly` refresh cookie & double-submit CSRF cookie on `/auth/refresh` and `/auth/logout` | Required by Section 6/10 web session spec | **Yes (`ADR-0004`)** |
| `@types/multer` (dev) | `apps/api` | TypeScript typing for NestJS `@UploadedFile()` (`Express.Multer.File`) bundled with `@nestjs/platform-express` | Avoids `any` in multipart controllers | **Yes (`ADR-0004`)** |
| `csv-parse` | `apps/api` | Strict RFC-4180 CSV parser (BOM handling, quoted fields, header validation) for `POST /users/import` | Safer than fragile string-splitting on commas/BOM | **Yes (`ADR-0004`)** |

**Zero-Extra-Dependency Design Choices:**
- **Magic-byte inspection (Section 6.4):** Implemented in pure Node `Buffer` checks for `PDF` (`%PDF-`), `JPEG` (`FF D8 FF`), and `PNG` (`89 50 4E 47 0D 0A 1A 0A`) — no extra dependency needed.
- **Rate limiting (Section 6 & 10):** Implemented as a NestJS `AuthRateLimitGuard` backed by already-approved `ioredis` (`ADR-0003`) — supports per-`employee_code` and per-IP counters across containers.
- **Bank account encryption (Section 10):** Implemented via Node built-in `node:crypto` AES-256-GCM (`ADR-0002`).
- **Web & Android UI:** Built strictly with existing Tailwind CSS / React Hook Form / Zod (`apps/web`) and Material 3 / Riverpod / `dio` / `flutter_secure_storage` / `go_router` (`apps/mobile`) — no additional UI packages.

---

## 4. Database & Forward-Only Migration Strategy

The `0001_init` migration already created `users`, `user_locations`, `locations`, `departments`, `refresh_tokens`, `password_resets`, `employee_documents`, `files`, `notifications`, `audit_logs`, and `settings` with `users_email_active_uq`.

Phase 1 adds **one forward-only migration** (`0002_phase1_auth_and_files`) before any Phase 1 DB code runs:
1. **`password_resets` hardening (Section 6 OTP rules):**
   - `attempts Int @default(0)` (tracks OTP verification failures against max 3 attempts).
   - `verified_at DateTime? @db.Timestamptz(6)` and `reset_token_hash String?` (cleanly binds `POST /auth/verify-otp` to `POST /auth/reset-password` without reusing raw OTP).
2. **`files` metadata (Section 6.4):**
   - `original_filename String?` (stores sanitised original filename metadata only; storage key remains `employee-documents/<user_id>/<uuid>`).
3. **`audit_logs` correlation ID (Section 6.4):**
   - `correlation_id String? @map("correlation_id")` (records request correlation ID on all audit entries, especially document access & denials).
4. **Migration Verification (Section 18.4):**
   - Forward-only SQL (`ALTER TABLE ... ADD COLUMN ...`); `0001_init/migration.sql` is never edited.
   - Tested on both (a) a clean ephemeral database (`0001_init` → `0002_phase1_auth_and_files`) and (b) an existing Phase 0 seeded database (`hrms_dev` copy) to confirm zero data loss.

---

## 5. Backend Architecture & API Specifications (`/api/v1`)

All controllers live inside `apps/api/src/modules/` (or top-level module folders per Section 4: `auth`, `users` including `users/documents`, `org`, `files`, `notifications`, `audit`, `settings`) with DTO validation, Swagger/OpenAPI annotations, and `packages/shared` regeneration (`pnpm openapi:export && pnpm codegen:clients`).

### 5.1 `auth` Module
- **Guards & Decorators:** `JwtAuthGuard` (global `APP_GUARD` with `@Public()` opt-out), `RolesGuard` (`@Roles(...)`), `AuthRateLimitGuard` (Redis per-IP + per-`employee_code` limits).
- **Token Architecture:**
  - Access JWT (15m TTL, payload `{ sub, employeeCode, role }`).
  - Refresh token format `<tokenId>.<randomHex32>` stored hashed (`argon2id` or SHA-256 HMAC) in `refresh_tokens(user_id, family_id, token_hash, device_id, expires_at, revoked_at)`.
  - **Reuse Detection:** If a presented refresh token is valid in signature/secret but `revoked_at IS NOT NULL`, immediately revoke **all** tokens sharing `family_id`, write `AUTH_TOKEN_REUSE_DETECTED` to `audit_logs`, and return `401`.
  - **Web Cookie + CSRF:** When client identifies as web (`client: 'web'` or `X-Client-Type: web`), `/auth/login` and `/auth/refresh` set `hrms_refresh_token` (`httpOnly`, `SameSite=Strict`, `Secure` when HTTPS/prod, path `/api/v1/auth`) and `hrms_csrf_token` (readable cookie). `/auth/refresh` and `/auth/logout` require matching `X-CSRF-Token` header for cookie sessions.
- **Endpoints:**
  - `POST /auth/login` (`@Public`, rate-limited; 5 failed attempts → 15m `locked_until`; inactive/deleted rejected; returns `mustChangePassword` + `locationConsentRequired`).
  - `POST /auth/refresh` (`@Public`, cookie+CSRF for web or body `refresh_token` for mobile; rotates token atomically in DB transaction).
  - `POST /auth/logout` (revokes refresh token family, clears cookies, audit-logged).
  - `POST /auth/change-password` (verifies `old_password`, validates password policy `>=8 chars, 1 letter, 1 digit`, sets `must_change_password = false`, revokes all active refresh tokens except optional current session / requires re-auth, audit-logged).
  - `POST /auth/forgot-password` (`@Public`, rate-limited per code & per IP; always returns `200 { message: "If the employee code is registered, an OTP has been sent." }`; creates 6-digit OTP in `password_resets` with 10m expiry and dispatches via `MessageGateway`).
  - `POST /auth/verify-otp` (`@Public`, rate-limited; checks expiry and `attempts < 3`; increments `attempts` atomically on mismatch; on success marks `verified_at` and issues short-lived `reset_token`).
  - `POST /auth/reset-password` (`@Public`; validates `reset_token` + password policy; updates `password_hash`, clears lockout/must-change, marks `used_at`, revokes all refresh tokens, audit-logged).
  - `POST /auth/accept-location-consent` (sets `location_consent_at = now()`, audit-logged).

### 5.2 `users`, `users/documents`, and `me` Modules
- **Field-Level Serialization & Masking Helper (`UserSerializer`):**
  - Strictly enforces Section 2.1 / 6.1:
    - `self` (`GET /me`): own profile fields + masked bank account (`****1234`).
    - `MANAGER` (`GET /users/:id` for direct reports only): **only** `id, employee_code, name, department, designation, email, phone, date_of_joining, status`. Never emergency contact, exit reason, bank details, or documents. Non-direct-reports return `403`.
    - `HR` & `ADMIN`: full profile fields + masked bank account (`****1234`) + `firstLoginPending` (`must_change_password`).
- **Endpoints (`users` & `me`):**
  - `GET /me`, `PATCH /me/profile` (strict DTO allowing **only** `emergency_contact_name`, `emergency_contact_phone`, `emergency_contact_relation`; `forbidNonWhitelisted` rejects `email`/`phone`/other fields), `PUT /me/device-token`.
  - `GET /users` (Admin, HR; pagination + `q, status, department_id, manager_id, location_id`).
  - `POST /users` (Admin; shared validation; checks active dept/location, valid ACTIVE manager, unique code/email; returns user + one-time `temporaryPassword`, never logged).
  - `GET /users/:id` (Admin, HR, or Manager of direct report).
  - `PATCH /users/:id` (Admin only; **rejects `status` field**; validates no reporting cycle via ancestor walk; if `manager_id` changes, calls `ApprovalReassignmentHook.repointManagerSteps(userId, newManagerId)` in the same transaction; notifies employee if email/phone changed; audit before/after).
  - `POST /users/:id/deactivate` (Admin only; forbids self or last active Admin; sets `status = INACTIVE`, defaults `date_of_exit` to company-local today if omitted, revokes refresh tokens + `fcm_device_token`, calls `ApprovalReassignmentHook.unassignApprover(userId)` in the same transaction; audit).
  - `POST /users/:id/activate` (Admin only; validates `date_of_exit` is null or `>=` today; sets `status = ACTIVE`; audit).
  - `DELETE /users/:id` (Admin only; forbids self or last active Admin; soft delete `deleted_at` + deactivate side effects; audit).
  - `POST /users/:id/reset-password` (Admin only; new random temp password, `must_change_password = true`, revokes refresh tokens, returns once, optional `MessageGateway` dispatch, audit without plaintext).
  - `PATCH /users/:id/bank-details` (HR or Admin; validates IFSC `^[A-Z]{4}0[A-Z0-9]{6}$`, non-empty account number & name; AES-256-GCM encrypted `bank_account_no_enc`; updates `bank_details_updated_at`; creates in-app notification; audit with masked account numbers).
  - `GET /users/import/template` (Admin; returns CSV template header + 1 sample row).
  - `POST /users/import` (Admin; multipart CSV `file` ≤ 2 MB; query flags `dry_run`, `format=csv`, `send_credentials`, `return_credentials`; validates headers strictly, max `user_import_max_rows` (500), rejects `ADMIN` role, resolves `manager_employee_code` across DB + same-file rows and rejects cycles, collects **all** row errors in one pass with Section 6.3 error codes `REQUIRED`, `INVALID_FORMAT`, `INVALID_VALUE`, `DUPLICATE_IN_FILE`, `ALREADY_EXISTS`, `UNKNOWN_REFERENCE`, `MANAGER_CYCLE`, `UNKNOWN_COLUMN`, `TOO_MANY_ROWS`; commits all users in one Prisma transaction or creates zero users with HTTP 422 `IMPORT_VALIDATION_FAILED`; CSV error export neutralises leading `=`, `+`, `-`, `@`; post-commit optional credential dispatch returning `delivery_failures` without rollback; `USER_IMPORT` + per-user `USER_CREATED` audit logs without plaintext passwords).
- **Endpoints (`users/documents`):**
  - `GET /users/:id/documents` (HR & Admin only; returns active metadata list; audits `DOCUMENT_LISTED` even when empty; Manager/Employee returns `403` and audits `DOCUMENT_ACCESS_DENIED`).
  - `POST /users/:id/documents` (HR & Admin only; multipart `file`, `category`, `document_name`, `description?`; checks size ≤ 5 MB → `413 DOCUMENT_TOO_LARGE` *before* S3 upload; checks magic bytes `PDF`/`JPG`/`PNG` → `400/422 DOCUMENT_TYPE_NOT_ALLOWED`; runs `VirusScanner.scan(buffer)`; stores private encrypted object at `employee-documents/<user_id>/<uuid>`; inserts `files` (`purpose = EMPLOYEE_DOCUMENT`) + `employee_documents` in transaction; audits `DOCUMENT_UPLOADED`).
  - `PATCH /users/:id/documents/:docId` (HR & Admin only; enforces `doc.userId === id` else `404`; updates metadata only; audits `DOCUMENT_UPDATED` with metadata-only before/after).
  - `DELETE /users/:id/documents/:docId` (HR & Admin only; enforces `doc.userId === id` else `404`; sets `deleted_at`; S3 object retained; audits `DOCUMENT_DELETED`).
  - `GET /users/:id/documents/:docId/download?disposition=inline|attachment` (HR & Admin only; enforces `doc.userId === id` else `404`; writes `DOCUMENT_ACCESSED` audit entry **before** generating signed URL with TTL `<= signed_url_ttl_seconds` (300s) and `ResponseContentDisposition`; audit excludes signed URL).

### 5.3 `files`, `org`, `settings`, `audit`, and `notifications` Modules
- `files`: `POST /files` (rejects `EMPLOYEE_DOCUMENT` purpose; enforces size/type + `VirusScanner` + S3 private SSE-S3 upload) and `GET /files/:id/url` (**strictly returns 403** for `purpose = EMPLOYEE_DOCUMENT` + writes `DOCUMENT_ACCESS_DENIED` audit log; for non-document purposes verifies owner/authorized role and returns signed URL ≤ 300s).
- `org`: `GET/POST/PATCH/DELETE /locations` and `/departments` (Admin write, authenticated/HR read; prevents deleting locations/departments referenced by active users).
- `settings`: `GET/PATCH /settings` (Admin only; reads/updates Section 13 settings keys with typed validation).
- `audit`: `AuditService.log(...)` (never logs passwords, OTPs, tokens, file bytes, or signed URLs) + `GET /audit-logs` (Admin only, paginated/filterable).
- `notifications`: `NotificationService.create(...)` for in-app notifications (email/phone/bank-details changes).

---

## 6. Web & Mobile UI Implementation Scope (Section 11)

Both clients consume regenerated OpenAPI clients (`@hrms/shared/generated/ts` and `hrms_api_client`) and shared Section 6.1 / 11 tokens & components:

### 6.1 Web Application (`apps/web`)
- **Shared UI Kit (`src/components/ui/`):** `StatusChip`, `EmptyState`, `ErrorRetry`, `PrimaryButton`, `ConfirmDialog`, `LoadingSkeleton`, Indian date formatter (`DD MMM YYYY`), light-theme tokens (`#1F4EA3`, `#F6F8FB`, `#FFFFFF`, 12px cards, 8px controls).
- **Auth & Session Flows:**
  - `/login`, `/change-password` (forced if `mustChangePassword`), `/forgot-password` (request OTP → verify OTP → reset password), `/consent` (location privacy consent screen), CSRF-aware auto-refresh interceptor on `401` using `/api/v1/auth/refresh`.
- **Employee Self-Service:** `/profile` (view full own profile, edit emergency contact, change password).
- **Admin / HR Console Layout (Sidebar + Topbar, role-gated):**
  - `/employees`: search, filters (`status`, `department_id`, `manager_id`, `location_id`), `"First login pending"` badge, Create User drawer.
  - `/employees/[id]`: *Profile* tab (Admin edit form, activate/deactivate modals with `date_of_exit`/`exit_reason`, reset password modal showing temp password once, HR/Admin bank-details editor showing `bank_details_updated_at` & masked account) and *Documents* tab (HR/Admin upload, category filter, inline view, download, metadata edit, soft delete with confirm dialog).
  - `/employees/import`: CSV Import wizard (download template → upload CSV → dry-run validation error table + downloadable error CSV → confirm import + optional one-time credentials display).
  - `/settings/locations`, `/settings/departments`, `/settings/system`, `/audit-logs` (Admin).

### 6.2 Android Application (`apps/mobile`)
- **Shared Widgets (`lib/core/widgets/`):** `StatusChip`, `EmptyState`, `ErrorRetry`, `PrimaryButton`, `AppTokens` Material 3 styling, ≥48 dp touch targets.
- **Auth & Onboarding Flow (`go_router` redirect guards):**
  - `LoginScreen` (Employee Code, show/hide Password, `'Forgot password?'` link — no self sign-up).
  - `ForceChangePasswordScreen` (blocks main tabs until `mustChangePassword == false`).
  - `LocationConsentScreen` (foreground location disclosure & `'Accept & Continue'` calling `POST /auth/accept-location-consent`; blocks attendance readiness until `location_consent_at` is set).
  - `ForgotPasswordScreen` (3-step OTP flow).
  - `Dio` interceptor: attaches Bearer access token from `FlutterSecureStorage`, automatically calls `POST /auth/refresh` on `401` with single-flight lock and stores rotated refresh token; clears storage & redirects to `/login` if refresh fails.
- **Navigation & Phase 1 Screens:**
  - 5-tab `NavigationBar`: *Home*, *Attendance*, *Leave*, *Requests*, *Profile* (+ conditional *Approvals* tab visible for Manager/HR/Admin). Non-Phase-1 tabs show clean Phase-placeholder `EmptyState` shell until Phases 2–5.
  - *Profile* tab: displays own profile (`GET /me`), inline/sheet emergency-contact edit (`PATCH /me/profile`), Change Password action, Logout action.
  - *Team Direct Reports* view (for Managers, reachable from Home/Profile): lists direct reports with basic Section 6.1 fields (`GET /users/:id`).

---

## 7. Test Coverage & Verification Strategy (Section 18.1 & 18.4)

Every business rule, endpoint, error code, and Section 2.1 permission row gets automated coverage:

1. **Unit Tests (`apps/api/test/unit/` & `packages/shared/test/`):**
   - Password policy, `argon2id` hashing, account lockout (5 attempts → 15m), refresh token rotation & reuse detection (`family_id` revocation), OTP 3-attempt limit & 10m expiry.
   - AES-256-GCM bank encryption/decryption round-trip & last-4 masking.
   - Manager cycle detection (`A → B → C → A` rejected), CSV parser, formula-injection neutralisation (`=`, `+`, `-`, `@`), all 9 CSV error codes.
   - Magic-byte file signature checks (`PDF`, `JPG`, `PNG`; `.exe` renamed to `.pdf` rejected), size limit check.
2. **Integration & API Contract Tests (`apps/api/test/integration/` against real Docker Postgres + Redis + MinIO):**
   - Full Auth suite: login, web cookie+CSRF refresh rotation, reuse detection revoking family, logout, forced password change, OTP reset (identical response for valid/invalid codes), lockout, inactive user login/refresh rejection.
   - Full User Admin & Profile suite: field-level visibility for Employee/Manager/HR/Admin, `PATCH /users/:id` rejecting `status`, self/last-Admin deactivate/delete protection, `PATCH /me/profile` rejecting email/phone, bank details encryption + notification.
   - **CSV Import tests (Phase 1 Acceptance #1–2):** 500-row CSV with 12 errors (`dry_run=true` returns all 12 errors & creates 0 users; without `dry_run` returns `422` & creates 0 users; valid file creates all in 1 transaction with `must_change_password = true`; logs & `audit_logs` contain zero temporary passwords); cycle/duplicate/existing/unknown-department error codes verified.
   - **Employee Documents & IDOR/Audit suite (Phase 1 Acceptance #3–7):** 403 for Employee & Manager on all `/users/:id/documents` endpoints; HR/Admin upload/list/download/edit/delete; `5.1 MB` → `413` & never stored in MinIO; renamed `.exe` → rejected; `GET /files/:id/url` for `EMPLOYEE_DOCUMENT` → `403`; employee B's `docId` under `/users/A/documents/` → `404`; every list/view/download/edit/delete/denied action writes exactly 1 audit row with no file contents, credentials, or signed URLs; signed URL TTL ≤ 300s.
   - **Negative Permission Matrix (Section 18.1 Step 13):** Explicit negative test for every Phase 1 row in Section 2.1.
3. **Web & Android Verification:**
   - `pnpm lint`, `pnpm test`, `pnpm test:e2e`, `pnpm build` (API + Next.js production build), plus browser UI walkthrough of login, forced password change, user creation, CSV import wizard, and documents tab.
   - `flutter analyze`, `flutter test` (auth flow, forced password change, consent gate, profile edit widget tests), and `flutter build apk --debug` / interactive emulator walkthrough where available.

---

## 8. Phase 1 Acceptance Criteria (Roadmap Section 12 — Word-for-Word Baseline)

Phase 1 is complete **only** when all criteria below pass with recorded evidence in `docs/PROGRESS.md`:
1. All roles (`EMPLOYEE`, `MANAGER`, `HR`, `ADMIN`) can log in on Web and Android.
2. Account lockout works (5 failed attempts → 15-minute lock, generic error message).
3. Forgot-password response is identical for valid and invalid employee codes; OTP verify (max 3 attempts, 10m expiry) and reset revoke refresh tokens.
4. Refresh token rotation and reuse detection (revoking token family) and web cookie + CSRF protection pass.
5. Forced first-login password change and location consent screen work on Web and Android.
6. Admin creates/edits/activates/deactivates/soft-deletes users; employee edits only emergency contact and resets own password; `PATCH /me/profile` rejects email/phone changes.
7. Manager receives only basic fields of direct reports and `403`/`404` for anyone else.
8. Deactivation revokes refresh tokens (next refresh fails), blocks login, sets `date_of_exit` when empty, and cannot be applied to the last active Admin or oneself.
9. 500-row CSV import with 12 errors: `dry_run=true` returns all 12 errors and creates 0 users; live import returns `422` and creates 0 users; valid import creates all in one transaction with `must_change_password = true`; no temporary password in app logs or `audit_logs`; manager cycle, duplicate code in file, existing code, and unknown department each return the exact error code.
10. Employee documents: Manager & Employee get `403` on every `/users/:id/documents` endpoint; HR & Admin can upload, list, download (`inline`/`attachment`), edit metadata, and soft-delete; `5.1 MB` file returns `413` and is never stored; renamed `.exe` `.pdf` is rejected by magic bytes; `GET /files/:id/url` for `EMPLOYEE_DOCUMENT` returns `403`; cross-employee `docId` returns `404`; signed URL TTL ≤ 300s; every list/view/download/upload/edit/delete/denied attempt produces 1 audit row excluding file contents, credentials, and signed URLs.
11. IDOR and negative RBAC guard tests pass for every Phase 1 capability; OpenAPI spec and TS/Dart clients regenerated; CI (`lint`, `test`, `build`, Flutter analyze/test/APK) is green.

---

## 9. Implementation Sequence (Post-Approval)

1. **Step 1 — ADR & Dependencies:** Submit `ADR-0004` (`cookie-parser`, `@types/cookie-parser`, `@types/multer`, `csv-parse`) for owner approval, then install.
2. **Step 2 — Database Migration:** Create and apply forward-only `0002_phase1_auth_and_files` migration on clean and seeded Phase 0 DB copies.
3. **Step 3 — Core Security, Audit & Org Foundation:** Implement `AuditModule`, `NotificationModule`, `OrgModule` (`/locations`, `/departments`), `SettingsModule`, `JwtAuthGuard`, `RolesGuard`, `AuthRateLimitGuard`, and AES-256-GCM bank crypto helper.
4. **Step 4 — Full Auth & Session Flows:** Implement refresh rotation + reuse detection, web cookie+CSRF, lockout, forced password change, OTP reset, and location consent.
5. **Step 5 — Users, Profiles, Lifecycle & CSV Import:** Implement `users`, `me`, `bank-details`, activation/deactivation hooks, and `POST /users/import` + template.
6. **Step 6 — Guarded `files` & `users/documents`:** Implement magic-byte validation, `VirusScanner` hook, MinIO/S3 private upload/signed URLs, `/files/:id/url` 403 enforcement, and full document audit logging.
7. **Step 7 — OpenAPI & Client Regeneration:** Export updated `openapi.json` and regenerate TS + Dart clients in `packages/shared`.
8. **Step 8 — Web & Android UI:** Build Phase 1 Web pages and Flutter Android screens using Section 11 tokens and shared widgets.
9. **Step 9 — Full Verification & Evidence:** Run all unit, integration, negative RBAC/IDOR, Web build, and Flutter analyze/test/APK checks, then record evidence in `docs/PROGRESS.md`.
