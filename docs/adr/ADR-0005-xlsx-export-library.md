# ADR-0005: Server-Side XLSX Export Library (`exceljs`)

**Date:** 2026-12-22  
**Phase:** Phase 2 — Attendance and Geofencing (and reused by Phases 3, 5, 6, 7 reports)  
**Status:** ACCEPTED — Project Owner Approval, 2026-12-22  
**Resolves:** `OQ-15` (Master Roadmap v2.0 Section 3, Section 7.6, Section 18.5, Section 19)  
**Governing Rules:** `HRMS_MVP_Master_Roadmap_v2.0.md` Sections 3, 7.6, 10, 18.5; `docs/plans/phase-2.md` Section 3

---

## Context & Need

Master Roadmap v2.0 Section 7.6 requires **every** report endpoint — starting in Phase 2 with `GET /api/v1/reports/attendance/monthly-summary` and `GET /api/v1/reports/attendance/department-wise` — to support `?format=xlsx` in addition to `json` and `csv`, enforcing:

- Server-side generation (no client-side conversion of sensitive/truncated payloads).
- Exact cell types and exact formatting (dates as `YYYY-MM-DD` / `DD MMM YYYY`, money columns in rupees with two decimals derived from integer paise without floating-point arithmetic in later phases, column headers with `(₹)`).
- Formula-injection neutralisation on string cells starting with `=`, `+`, `-`, `@`, tab, or CR.
- Export row cap of `report_export_max_rows` (default `50,000`, returning HTTP `422 EXPORT_TOO_LARGE` when exceeded).
- Audit logging (`REPORT_EXPORTED`) without exposing row data.

Section 3 explicitly anticipates choosing **one** server-side XLSX library via ADR during Phase 2, reviewed and accepted by the project owner **before installation** (Section 18.5).

---

## Proposed Dependency

| Package | Workspace | Kind | Purpose | Licence | Maintenance | Size / Footprint |
| --- | --- | --- | --- | --- | --- | --- |
| `exceljs` | `apps/api` | Runtime | Generate typed `.xlsx` workbooks server-side (in-memory `Workbook` for small reports and streaming `WorkbookWriter` for large exports up to 50,000 rows) | MIT | Widely adopted (`exceljs/exceljs`), mature stable API, built-in TypeScript definitions (`.d.ts`) | ~1.5 MB unpack (pure JS, zero native binaries; standard deps e.g. `archiver`, `jszip`, `dayjs`, `readable-stream`) |

*(No `@types/exceljs` is needed because `exceljs` ships bundled TypeScript definitions. No other dependency is introduced by this ADR.)*

---

## Alternatives Considered

| Option | Licence | Maintenance & Ecosystem | Security | Streaming / Memory (50k rows) | Decision |
| --- | --- | --- | --- | --- | --- |
| **`exceljs`** | **MIT** | Mature, widely used in NestJS/Node enterprise apps, ships bundled `.d.ts`, rich formatting (headers, column widths, number formats, freeze panes) | Pure JS, write-only usage in our service (never parses untrusted uploaded `.xlsx` files, avoiding parser attack surface). Transitive deps must be kept patched via `pnpm audit`. | **Supports true streaming** via `ExcelJS.stream.xlsx.WorkbookWriter` writing directly to an HTTP response stream or temp buffer, keeping heap bounded even near the 50,000-row cap. | **Recommended** |
| `xlsx` (SheetJS) | Apache-2.0 | Free npm registry package stopped receiving updates at `0.18.5` (later versions moved to SheetJS's private CDN tarball, complicating reproducible `pnpm --frozen-lockfile` / Docker / CI builds). | Public npm `0.18.5` carries known historical prototype-pollution and ReDoS advisories (`CVE-2023-30533`, `CVE-2024-22363`). | In-memory DOM/sheet model only in community edition; higher memory footprint on 50k rows. | Rejected |
| `write-excel-file` | MIT | Smaller, actively maintained write-only library with minimal deps. | Small attack surface (write-only). | Good for simple flat tables, but weaker support for multi-sheet styling, number formats, auto-fit column widths, and streaming `WorkbookWriter` semantics needed across Phase 2–7 reports (especially payroll summaries). | Rejected |
| Hand-rolled ZIP/OOXML generator | N/A | High maintenance burden, brittle escaping/shared-string/XML namespace handling. | Error-prone XML escaping could corrupt workbooks or introduce injection bugs. | Complex to implement reliably. | Rejected |

---

## Compatibility & Memory Usage

- **Runtime compatibility:** Verified compatible with Node.js `22.16.0` (`.nvmrc` / Docker Alpine images), Node.js `24.x` (local workstation), NestJS 11, CommonJS/ESM interop via `import ExcelJS from 'exceljs'`, and TypeScript `5.8` `strict: true` (bundled `index.d.ts`).
- **Docker image impact:** Pure JavaScript — requires **zero** OS packages or native compilation (`node-gyp`) inside `node:22.16.0-alpine3.22`.
- **Memory profile:**
  - Typical Phase 2 monthly attendance summary (50–500 rows) uses `< 5 MB` heap with `Workbook.xlsx.writeBuffer()`.
  - Near the `report_export_max_rows` ceiling (50,000 rows × ~12 columns), using `ExcelJS.stream.xlsx.WorkbookWriter` with a PassThrough / Express `Response` stream avoids holding the full uncompressed XML DOM in memory.
  - Because exports are strictly capped at `report_export_max_rows` (`50,000`) and bounded by `report_max_range_days` (`366`), worst-case export memory and latency remain controlled and predictable.
- **Note on upstream maintenance cadence:** `exceljs` releases are mature and infrequent rather than weekly. In our codebase it is used **exclusively behind a small internal adapter** (`ReportExporterService` in `apps/api/src/reports/`), so swapping to another library in the future touches a single file.

---

## Security Implications & Controls

1. **Write-only usage (no untrusted parsing):** Phase 2–7 reports only *generate* `.xlsx` files from validated PostgreSQL query results. `exceljs` will **never** be called to parse user-uploaded spreadsheets (uploads remain strict RFC-4180 CSV via `csv-parse` from `ADR-0004`).
2. **Formula-injection protection:** Every string cell value is passed through our formula-neutralisation helper (prefixing values beginning with `=`, `+`, `-`, `@`, `\t`, or `\r` with `'`) AND explicitly written as a plain string cell value (never `{ formula: ... }`), preventing spreadsheet formula execution in Excel / LibreOffice / Google Sheets.
3. **Money precision:** Later-phase report exporters (Phases 5–7) format integer paise into exact rupee strings/values without floating-point arithmetic, keeping `(₹)` in column headers.
4. **Access control & auditing:** `?format=xlsx` uses the exact same RBAC guards, Manager direct-report scoping, `report_max_range_days`, and `report_export_max_rows` checks as `?format=json`, sets `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` + `Content-Disposition: attachment; filename="..."` + `X-Content-Type-Options: nosniff`, and writes one `REPORT_EXPORTED` audit entry excluding row data.
5. **Supply chain:** Pin exact/semver range in `apps/api/package.json` and `pnpm-lock.yaml`; Docker and CI use `pnpm install --frozen-lockfile`. Run `pnpm audit --prod` during security review (Phase 7).

---

## Justification & Decision

`exceljs` satisfies all Section 7.6 requirements with an MIT licence, pure-JS Alpine/Docker compatibility, bundled TypeScript types, streaming support for up to 50,000 rows, rich formatting for attendance and future payroll/reimbursement reports, and clean isolation behind `ReportExporterService`. It avoids the unpatched public npm `xlsx` (`0.18.5`) advisories and private-CDN lockfile issues.

**Decision:** ACCEPTED — Project Owner Approval, 2026-12-22. Install **`exceljs`** as a runtime dependency in `apps/api` (no `@types/exceljs`). Keep all XLSX generation behind `ReportExporterService`, use `WorkbookWriter` for large exports, enforce formula-injection neutralisation and plain string cells, cap exports at `report_export_max_rows` (50,000), and verify correctness and memory behaviour with a real 50,000-row test rather than treating estimates above as proven results.

---

## Consequences

- Once accepted, `apps/api/package.json` adds one runtime dependency (`exceljs`) and `pnpm-lock.yaml` is updated.
- `OQ-15` in `docs/OPEN_QUESTIONS.md` moves from `OPEN` to `DECIDED`.
- All report exports (`monthly-summary`, `department-wise`, and subsequent Phase 3–7 reports) share one internal `ReportExporterService` adapter (CSV + XLSX) with unified formula neutralisation, row/range caps, and `REPORT_EXPORTED` auditing.
- Zero changes to the approved technology stack or other workspace packages.
