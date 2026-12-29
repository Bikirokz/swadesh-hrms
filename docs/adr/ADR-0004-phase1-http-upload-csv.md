# ADR-0004: Phase 1 HTTP Cookie Parsing, Multipart Upload Typing, and CSV Parsing Dependencies

**Date:** 2026-12-21  
**Phase:** Phase 1 — Authentication, User Administration, Employee Profiles, Onboarding and Document Management  
**Status:** ACCEPTED (Approved by Project Owner 2026-12-21)  
**Governing Rules:** `HRMS_MVP_Master_Roadmap_v2.0.md` Sections 3, 6, 6.3, 6.4, 10, 18.5; `docs/plans/phase-1.md` Section 3

---

## Context & Need

Phase 1 requires three concrete server-side HTTP/data capabilities in `apps/api` that are implied by Master Roadmap v2.0 without being named verbatim in Section 3:

1. **Web session cookies & CSRF protection (Sections 6, 10):** Parsing the `httpOnly; SameSite=Strict` refresh token cookie (`hrms_refresh_token`) and double-submit CSRF cookie (`hrms_csrf_token`) on `/api/v1/auth/refresh` and `/api/v1/auth/logout`.
2. **Typed multipart file uploads (Sections 6.3, 6.4, 9):** Strict TypeScript typing for `@UploadedFile()` (`Express.Multer.File`) when handling `POST /api/v1/users/import`, `POST /api/v1/users/:id/documents`, and `POST /api/v1/files`. (`multer` itself is already bundled by `@nestjs/platform-express`.)
3. **RFC-4180 CSV bulk import parsing (Section 6.3):** Reliable, BOM-tolerant, quoted-field-safe parsing of uploaded CSV files (up to `user_import_max_rows` = 500 rows / 2 MB) with strict header validation and accurate row/column error reporting.

Per Section 18.5, none of these four packages may be installed until this ADR is formally recorded as `ACCEPTED`.

---

## Proposed Dependencies

| Package | Workspace | Kind | Purpose | Licence | Maintenance | Size / Footprint |
| --- | --- | --- | --- | --- | --- | --- |
| `cookie-parser` | `apps/api` | Runtime | Express middleware to parse incoming `Cookie` headers into `req.cookies` for refresh-token and double-submit CSRF checks | MIT | Official Express.js middleware (`expressjs/cookie-parser`), stable & widely deployed | ~15 KB unpack (tiny, 2 minimal deps: `cookie`, `cookie-signature`) |
| `@types/cookie-parser` | `apps/api` | Dev | TypeScript type definitions for `cookie-parser` | MIT | DefinitelyTyped, actively maintained | Dev-only (0 B runtime impact) |
| `@types/multer` | `apps/api` | Dev | TypeScript type definitions for `Express.Multer.File` used by NestJS `FileInterceptor` | MIT | DefinitelyTyped, actively maintained | Dev-only (0 B runtime impact) |
| `csv-parse` | `apps/api` | Runtime | Strict RFC-4180 CSV parser with UTF-8 BOM support, quoted multiline cells, column header extraction, and row/size bounds | MIT | Actively maintained (`adaltas/node-csv`), zero runtime dependencies | ~120 KB unpack (zero transitive runtime deps) |

*(No extra package is proposed for magic-byte file checks, rate limiting, bank-account encryption, or Web/Android UI: those reuse pure Node `Buffer` checks, `ioredis` from `ADR-0003`, `node:crypto` AES-256-GCM from `ADR-0002`, and existing Web/Flutter stack dependencies.)*

---

## Alternatives Considered

1. **`cookie-parser` (+ `@types/cookie-parser`):**
   - *Alternative A:* Hand-rolled `req.headers.cookie` string splitting — brittle on URL-encoded values, whitespace, and malformed headers; increases auth/CSRF bug risk.
   - *Selected:* `cookie-parser` — official NestJS/Express recommendation, minimal footprint, MIT-licensed.
2. **`@types/multer`:**
   - *Alternative A:* Typing `@UploadedFile()` as `any` or duplicating partial manual interfaces — weakens strict TypeScript (`strict: true`) guarantees across upload controllers and security checks (`buffer`, `size`, `originalname`, `mimetype`).
   - *Selected:* `@types/multer` (dev-only) — zero runtime impact and exact alignment with `@nestjs/platform-express`.
3. **`csv-parse`:**
   - *Alternative A:* Custom `line.split(',')` parser — breaks on UTF-8 BOM, CRLF/LF differences, escaped quotes (`""`), and commas inside fields (e.g., designation, emergency contact name, or address-like text).
   - *Alternative B:* `papaparse` — browser-first design with larger API surface; weaker Node streaming/buffer ergonomics than `csv-parse/sync`.
   - *Selected:* `csv-parse` — zero runtime dependencies, native `bom: true`, exact row-count & column mismatch errors compatible with Section 6.3 (`UNKNOWN_COLUMN`, `TOO_MANY_ROWS`, per-row error reporting).

---

## Security Implications & Controls

- **`cookie-parser`:**
  - Cookies are parsed read-only; no cookie-signing secret is relied upon for authentication integrity because refresh tokens are opaque random secrets hashed in PostgreSQL (`refresh_tokens.token_hash`).
  - Refresh cookie uses `httpOnly: true`, `SameSite=Strict`, `Secure: true` in production/HTTPS, scoped `path: '/api/v1/auth'`, and `/auth/refresh` + `/auth/logout` enforce double-submit CSRF matching between `hrms_csrf_token` cookie and `X-CSRF-Token` header.
- **`@types/multer` (and upload handling):**
  - Dev-only type definitions; no executable code ships to production.
  - Runtime upload safety is enforced via explicit Multer `memoryStorage()` size limits (`2 MB` for CSV import; `employee_document_max_mb` = `5 MB` for documents returning HTTP `413 DOCUMENT_TOO_LARGE` before S3 upload), magic-byte validation (`PDF`, `JPG`, `PNG` only), `VirusScanner` hook, sanitised original filename metadata, and non-guessable S3 keys (`employee-documents/<user_id>/<uuid>`).
- **`csv-parse`:**
  - Zero transitive dependencies minimize supply-chain risk.
  - Input buffer is capped at `2 MB` before parsing; `max_record_size` and row cap (`user_import_max_rows` = 500) prevent memory/DoS exhaustion.
  - Prototype-pollution safe: parsed rows are validated strictly through the Section 6.1 Zod schema with explicit known column allowlist (`UNKNOWN_COLUMN` rejected).
  - Outbound CSV error reports and templates neutralize formula injection (prefixing cells starting with `=`, `+`, `-`, or `@` per Section 6.3 & 10).
- **Logging:** None of these packages log request bodies, cookies, file contents, or CSV credentials; `AppLoggerService` redaction remains active globally.

---

## Justification & Decision

All four packages are standard, minimal, MIT-licensed dependencies directly necessary to implement the approved Phase 1 security and CSV import requirements cleanly without fragile custom parsers or `any` types.

**Decision:** Install `cookie-parser`, `@types/cookie-parser`, `@types/multer`, and `csv-parse` in `apps/api` **only after** this ADR is formally updated to `ACCEPTED` by the project owner.

---

## Consequences

- `apps/api/package.json` adds 2 minimal runtime dependencies (`cookie-parser`, `csv-parse`) and 2 dev-only type packages (`@types/cookie-parser`, `@types/multer`), with `pnpm-lock.yaml` updated accordingly.
- Dockerfiles (`apps/api/Dockerfile`, `apps/web/Dockerfile`) continue using `pnpm install --frozen-lockfile`.
- Zero technology stack substitutions and zero unapproved libraries introduced.
