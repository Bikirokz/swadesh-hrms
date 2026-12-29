# ADR-0007: Payslip PDF Generation via Puppeteer & Chromium

**Status:** ACCEPTED — Project Owner Approval, 2026-12-29  
**Date:** 2026-12-25 (Accepted 2026-12-29)  
**Phase:** Phase 6 — Payroll, Bank Payout Sheet & Payslips  
**Scope:** `apps/api` and `apps/api/Dockerfile` only (no Web or Mobile dependencies)

---

## 1. Context

`HRMS_MVP_Master_Roadmap_v2.0.md` Section 3 mandates:

> **PDF:** Server-side HTML-to-PDF (**Puppeteer**) for payslips

Currently `apps/api/package.json` contains **no** PDF library, and `apps/api/Dockerfile` runs on `node:22.16.0-alpine3.22` without Chromium or system fonts installed.

Per Section 18.5 governance (ADR-before-installation), **neither `puppeteer` nor `puppeteer-core` nor system Chromium packages may be installed** until this ADR is formally marked `ACCEPTED` by the Project Owner.

## 2. Proposed Approach (Recommended)

Use **`puppeteer-core`** (exact pinned version at install time, MIT/Apache-2.0) paired with **Alpine's `chromium` package** inside `apps/api/Dockerfile`, rather than downloading Puppeteer's bundled x86-64 glibc Chromium binary (which fails on musl/Alpine and bloats `node_modules`).

| Item | Detail |
| --- | --- |
| Package | `puppeteer-core` (Apache-2.0) in `apps/api` only |
| Runtime binary | Alpine `apk add --no-cache chromium nss freetype harfbuzz ca-certificates ttf-freefont` (`PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser`) |
| Image size impact | ~300–400 MB added to `apps/api` Docker runner image |
| Concurrency / Memory | BullMQ `payslip-pdf` worker configured with `concurrency: 1`, launching/reusing a single browser context per batch and closing cleanly after idle/shutdown (`--disable-dev-shm-usage`, `--no-sandbox`) |
| Local Windows dev | Optional `PUPPETEER_EXECUTABLE_PATH` pointing to local Edge/Chrome for non-Docker runs; CI/Docker uses Alpine Chromium |
| Unit/E2E tests | E2E runs against Docker API/Chromium or mocked adapter in unit tests; PDF output verified by `%PDF-` magic bytes and size > 0 |

## 3. Alternatives Considered

1. **Full `puppeteer` npm package + switch API Dockerfile from Alpine to `node:22.16.0-bookworm-slim`:** Works out of the box with bundled Chrome, but changes the base image established in Phase 0 and adds ~450–600 MB.
2. **Pure JS PDF libraries (`pdfkit`, `pdfmake`):** Smaller image, no Chromium — **rejected** because Roadmap Section 3 explicitly mandates *"Server-side HTML-to-PDF (Puppeteer)"* and substituting violates Section 3 & Section 18.3.
3. **External HTML-to-PDF SaaS / sidecar container:** Adds new infrastructure service not in the approved Docker Compose stack and sends sensitive salary PII to a third party.

## 4. Security Hardening Requirements

Because HTML-to-PDF engines can become an SSRF or LFI vector if untrusted input is rendered carelessly:
- **Zero external network access:** `page.setRequestInterception(true)` aborts every request whose URL is not `data:` or `about:blank`.
- **Self-contained HTML template:** All CSS and layout embedded inline (no CDN fonts, images, or remote logos).
- **Strict HTML escaping:** Every dynamic field (company name, employee name, code, designation, department, line-item label, adjustment reason) is HTML-escaped before template interpolation.
- **No JS execution needed:** `page.setJavaScriptEnabled(false)`.
- **No sensitive temp files left on disk:** Render directly to `Buffer` (`page.pdf({ format: 'A4', printBackground: true })`), upload straight to private SSE-S3 bucket (`FilePurpose.PAYSLIP`), never persist PDF bytes in PostgreSQL or logs.
- **Container isolation:** Runs as non-root user where feasible or with minimal Chromium flags (`--no-sandbox` only inside containerized API, never exposing remote debugging ports).

## 5. Compatibility & Risks

- **Risk:** Alpine `chromium` version bumps in future `alpine3.22` rebuilds can occasionally require matching `puppeteer-core` APIs. Mitigation: pin `puppeteer-core` and test a real payslip PDF render in Phase 6 Docker verification.
- **Risk:** Chromium memory usage on low-RAM hosts (~200–350 MB peak per active page). Mitigation: `concurrency: 1` BullMQ worker and sequential page rendering with explicit `page.close()` in `finally`.
- **License:** Apache-2.0 (`puppeteer-core`) and BSD/MIT-compatible Chromium — commercially usable.

## 6. Decision Recorded

**ACCEPTED (2026-12-29):** Project Owner formally accepted Option 1: **`puppeteer-core` + Alpine `chromium`**, retaining the approved `node:22.16.0-alpine3.22` base image for `apps/api`. Resolve and pin `puppeteer-core` in `apps/api/package.json` and `pnpm-lock.yaml`, enforce offline HTML rendering + escaping + disabled JS + network request blocking + private SSE-S3 storage + `concurrency: 1` BullMQ worker, and verify real PDF generation inside Docker.
