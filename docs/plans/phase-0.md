# Phase 0 Implementation Plan — Foundation

**Status:** PROPOSED (Awaiting Project Owner Approval)  
**Target Phase:** Phase 0 — Foundation (Week 1)  
**Governing Specification:** `HRMS_MVP_Master_Roadmap_v2.0.md` (Sections 0, 3, 4, 5, 6, 6.1, 10, 11, 12, 13, 14, 15, 17, 18, 19)  
**Project Root:** `D:\Projects\Swadesh HRMS\`  
**Approved Stack & Layout:** Monorepo directly in project root · `pnpm` · NestJS + TypeScript · Next.js + TypeScript · Flutter · PostgreSQL + Prisma · Docker Compose (PostgreSQL, Redis, MinIO, Mailpit)

---

## 1. Objective & Scope Boundary

Phase 0 establishes the runnable monorepo skeleton, infrastructure services, CI pipeline, documentation scaffolding, database schema and seed, shared package (`packages/shared`), backend skeleton (`apps/api`), web shell (`apps/web`), and Android Flutter shell (`apps/mobile`) with generated API clients.

**Strictly In Scope (Roadmap Section 12 — Phase 0):**
- Git repository initialization, root workspace configuration (`pnpm`), and GitHub Actions CI (`lint`, `test`, `build`).
- Documentation scaffolding: `docs/PROGRESS.md`, `docs/OPEN_QUESTIONS.md` (seeded with `OQ-01` to `OQ-17`), and `docs/adr/` (with Phase 0 ADRs for any non-obvious library choices such as OpenAPI client generator).
- Docker Compose stack: PostgreSQL 15+, Redis, MinIO (private bucket with encryption at rest enabled), Mailpit, plus API/Web service definitions and health checks.
- Prisma baseline schema covering Section 5 data model, initial forward-only migration, and idempotent seed script (`ADMIN001`, default `settings`, default `leave_types`, `weekoff_policy`, initial org location/department).
- `packages/shared`: design tokens (Section 11), shared enums (`files.purpose`, document categories, ageing bands, domain enums), Section 6.1 shared Zod validation schema, OpenAPI artifact, and generated TypeScript + Dart API clients.
- `apps/api`: NestJS modular-monolith skeleton under `/api/v1`, typed config validation, structured logger (redacting secrets/PII), global error filter (`{ code, message, details }`), Swagger/OpenAPI generation, `GET /api/v1/health` (DB + Redis + MinIO checks), `MessageGateway` interface + console/Mailpit dev adapter, and minimal `POST /api/v1/auth/login` sufficient to verify Phase 0 acceptance ("seed Admin can log in").
- `apps/web`: Next.js (App Router, TypeScript, Tailwind CSS) shell wired to `packages/shared` design tokens and generated TypeScript API client, showing a minimal health/login verification shell.
- `apps/mobile`: Flutter (Dart, Material 3, Riverpod, `go_router`, `dio`, `flutter_secure_storage`, `geolocator`) shell wired to shared design tokens and generated Dart API client, building cleanly for Android.

**Strictly Out of Scope for Phase 0 (Deferred to Phases 1–7 / Excluded by Sections 16–17):**
- Full Phase 1 authentication workflows (refresh token rotation/reuse detection, CSRF, lockout, OTP forgot/reset password, forced password change flow, location consent flow, RBAC CRUD, CSV import, employee documents).
- Any Phase 2–7 business logic (attendance, leave, week-off, approvals, reimbursements, payroll, payslips, reports, HR dashboard).
- Any Post-MVP or Excluded features (Section 16 & Section 17.2–17.3).
- Installing an XLSX library (deferred to Phase 2 ADR per Section 3 and `OQ-15`).

---

## 2. Workstation Prerequisites (Must Be Installed Before Phase 0 Execution)

Verified during the A0 audit on this workstation:

| Tool | Audit Observation | Required Action Before Phase 0 Execution |
| --- | --- | --- |
| **Docker Desktop (with Docker Compose v2)** | `docker` command not found in `PATH` | Install Docker Desktop for Windows (WSL2 backend) and ensure `docker compose version` succeeds and daemon runs. Required for PostgreSQL, Redis, MinIO, Mailpit, and Phase 0 acceptance (`docker compose up`). |
| **pnpm** | `pnpm` command not found in `PATH` | Install exact **`pnpm@10.11.0`** (`corepack enable && corepack prepare pnpm@10.11.0 --activate`, or `npm install -g pnpm@10.11.0`). Do not use another version or range. |
| **Node.js (Compatibility Check)** | `node v24.20.0`, `npm 11.19.0` installed | Verify native module compatibility (see Section 3 below) or install **Node.js 22 LTS** via `nvm-windows` / official installer if `argon2` or `puppeteer` fails on `v24.20.0`. |
| **Flutter & Android Toolchain** | `flutter.bat` found at `D:\Development\flutter\bin\flutter.bat`, but `flutter --version` exited with code `1` | Run `flutter doctor -v` interactively, accept Android SDK licenses (`flutter doctor --android-licenses`), and confirm Android SDK + Java/Gradle build tools are healthy before building `apps/mobile`. |
| **PostgreSQL CLI (`psql`)** *(optional)* | `psql` not found in `PATH` | Optional if executing SQL checks via `docker compose exec postgres psql ...`; otherwise install PostgreSQL client tools. |
| **Git** | `git version 2.55.0.windows.5` installed | Ready; configure `user.name` and `user.email` locally if not yet set. |

---

## 3. Node.js Compatibility Requirements

- **Observed Runtime:** `Node.js v24.20.0` is installed on the workstation.
- **Compatibility Risks on Node 24:**
  1. **`argon2` (Roadmap Section 3):** Uses native C++ bindings (`node-gyp` / prebuilt N-API binaries). If prebuilt Windows binaries are unavailable for Node 24 ABI, `pnpm install` will require Visual Studio C++ Build Tools + Python or fallback to Node 22 LTS.
  2. **NestJS (v10/v11), Prisma (v6), Next.js (v15), BullMQ:** All actively support Node 20 LTS and Node 22 LTS; Node 24 support varies across transitive dependencies and ESLint/SWC native plugins.
  3. **Puppeteer (Section 3, used later in Phase 6):** Not needed in Phase 0 runtime, so do not install prematurely; note Node LTS parity for CI.
- **Phase 0 Compatibility & Exact Version Pinning Standard:**
  - **Selected exact `pnpm` version:** **`10.11.0`** (pinned without ranges).
  - Root `package.json` must declare:
    - `"packageManager": "pnpm@10.11.0"`
    - `"engines": { "node": ">=20.18.0 <25.0.0", "pnpm": "10.11.0" }` (exact `pnpm` version, no range)
    - Explicit `pnpm.onlyBuiltDependencies` allowlist (for `argon2` and `@prisma/engines` / `prisma`, since `pnpm` v10 blocks arbitrary postinstall scripts by default).
  - GitHub Actions (`.github/workflows/ci.yml`) must use `pnpm/action-setup` pinned to exact version `10.11.0` (matching `packageManager`).
  - Add `.nvmrc` (`22.16.0`, matching Docker `node:22.16.0-alpine3.22` containers), and test `pnpm install` + `argon2` native build on the host Node version during Phase 0 Step 1. If `argon2` or NestJS tooling exhibits any native build issue on `v24.20.0`, standardize the workstation and CI on **Node 22 LTS (`22.16.0`)** immediately.

---

## 4. Git Initialization & Branching Strategy

### Initialization
- Initialize Git directly in `D:\Projects\Swadesh HRMS\` (`git init -b main`).
- Create a strict root `.gitignore` before staging any files, excluding:
  - `node_modules/`, `.pnpm-store/`, `dist/`, `.next/`, `build/`, `coverage/`
  - `.env`, `.env.*` (except committed `.env.example` templates)
  - Flutter build artifacts (`apps/mobile/.dart_tool/`, `apps/mobile/build/`, `apps/mobile/.flutter-plugins*`, `*.iml`)
  - Local container volumes, logs (`*.log`), OS junk (`Thumbs.db`, `.DS_Store`), IDE secrets, keystores (`*.jks`, `*.keystore`).
- Preserve the four governing specification files untouched on `main`.

### Branching & Commit Governance
- **Protected baseline branch:** `main` (always green on CI: `lint`, `test`, `build`).
- **Phase branch:** `phase-0-foundation` branched from `main` (future phases follow `phase-<N>-<short-name>`).
- **Commit discipline:**
  - Small, logical commits (e.g., `chore(repo): initialize monorepo and governance docs`, `chore(infra): add docker-compose and minio bucket init`, `feat(shared): add design tokens, enums and validation schemas`, `feat(api): add prisma baseline schema, seed and nestjs skeleton`, `feat(web,mobile): add nextjs and flutter shells with generated clients`, `ci: add github actions lint, test and build workflow`).
  - Never commit `.env` files, private keys, temporary passwords, or unapproved dependencies.
  - Merge `phase-0-foundation` → `main` only after **all** Phase 0 acceptance criteria pass and `docs/PROGRESS.md` is updated with verification evidence (Section 18.2 & 18.4).

---

## 5. Target Monorepo Directory Structure & Required Files

All folders sit directly inside `D:\Projects\Swadesh HRMS\`:

```text
D:\Projects\Swadesh HRMS\
├── .github/
│   └── workflows/
│       └── ci.yml                        # Lint, unit/integration tests, OpenAPI check, API/Web/Flutter build
├── .gitignore
├── .nvmrc                                # 22.16.0
├── .env.example                          # Documented environment template (no real secrets)
├── docker-compose.yml                    # postgres, redis, minio, minio-init, mailpit, api, web
├── package.json                          # Root scripts, engines (pnpm 10.11.0 exact), packageManager: pnpm@10.11.0
├── pnpm-workspace.yaml                   # apps/*, packages/*
├── tsconfig.base.json                    # Shared strict TypeScript compiler options
│
├── docs/
│   ├── PROGRESS.md                       # Section 18.6 format
│   ├── OPEN_QUESTIONS.md                 # Section 18.7 format, seeded with OQ-01..OQ-17 from Section 19
│   ├── adr/
│   │   ├── ADR-0001-monorepo-tooling.md  # Workspace tooling, OpenAPI TS/Dart generators, dev/test tooling
│   │   ├── ADR-0002-security-crypto.md   # argon2id, JWT/Helmet/config & AES-256-GCM implementation packages
│   │   └── ADR-0003-infra-adapters.md    # ioredis, AWS S3 SDK, nodemailer (Mailpit SMTP adapter)
│   └── plans/
│       └── phase-0.md                    # This plan
│
├── packages/
│   └── shared/
│       ├── package.json
│       ├── tsconfig.json
│       ├── src/
│       │   ├── index.ts
│       │   ├── design-tokens/
│       │   │   ├── tokens.json           # Single source of truth (Section 11 colors, typography, spacing, radii)
│       │   │   ├── index.ts              # TS exports + Tailwind theme preset helper
│       │   │   └── flutter_tokens.dart   # Generated/synced Dart constants (or generator script)
│       │   ├── enums/
│       │   │   └── index.ts              # Role, UserStatus, FilePurpose, EmployeeDocumentCategory, AgeingBand, etc.
│       │   ├── constants/
│       │   │   └── index.ts              # Setting keys (Section 13), error codes (Section 9), date/money formats
│       │   ├── validation/
│       │   │   └── user-profile.schema.ts # Shared Zod schema from Section 6.1
│       │   └── generated/
│       │       ├── ts/                   # Generated TypeScript OpenAPI client + types
│       │       └── dart/                 # Generated Dart API client for apps/mobile
│       └── openapi/
│           └── openapi.json              # Exported from NestJS Swagger
│
├── apps/
│   ├── api/                              # NestJS backend
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── nest-cli.json
│   │   ├── Dockerfile
│   │   ├── prisma/
│   │   │   ├── schema.prisma             # Full Section 5 baseline schema
│   │   │   ├── seed.ts                   # Dev/CI-only idempotent seed (aborts if NODE_ENV=production)
│   │   │   ├── prod-init.ts              # Separate, explicitly authorised production bootstrap CLI (manual runbook only)
│   │   │   └── migrations/
│   │   │       └── 0001_init/
│   │   │           └── migration.sql     # Forward-only initial migration + partial unique indexes
│   │   ├── src/
│   │   │   ├── main.ts                   # Global prefix /api/v1, Swagger setup, ValidationPipe, Helmet, CORS
│   │   │   ├── app.module.ts
│   │   │   ├── config/
│   │   │   │   ├── env.validation.ts     # Fail-fast env validation (Zod/Joi/class-validator)
│   │   │   │   └── app-config.service.ts
│   │   │   ├── common/
│   │   │   │   ├── filters/
│   │   │   │   │   └── http-exception.filter.ts  # { code, message, details } format (Section 9)
│   │   │   │   ├── logging/
│   │   │   │   │   └── app-logger.service.ts     # Structured JSON logger with secret/PII redaction
│   │   │   │   └── prisma/
│   │   │   │       ├── prisma.module.ts
│   │   │   │       └── prisma.service.ts
│   │   │   ├── health/
│   │   │   │   ├── health.module.ts
│   │   │   │   └── health.controller.ts  # GET /api/v1/health (Postgres, Redis, MinIO connectivity)
│   │   │   ├── messaging/
│   │   │   │   ├── message-gateway.interface.ts  # Email + SMS gateway abstraction (Section 3)
│   │   │   │   ├── dev-message-gateway.service.ts # Mailpit SMTP + console SMS stub for local dev
│   │   │   │   └── messaging.module.ts
│   │   │   └── auth/                     # Minimal Phase 0 login verification only (POST /api/v1/auth/login)
│   │   │       ├── auth.module.ts
│   │   │       ├── auth.controller.ts
│   │   │       ├── auth.service.ts
│   │   │       └── dto/login.dto.ts
│   │   ├── scripts/
│   │   │   └── export-openapi.ts         # Generates packages/shared/openapi/openapi.json without booting DB
│   │   └── test/
│   │       ├── unit/
│   │       │   ├── error-filter.spec.ts
│   │       │   ├── shared-validation.spec.ts
│   │       │   └── health.controller.spec.ts
│   │       └── integration/
│   │           └── phase0.e2e-spec.ts    # /health, seed ADMIN001 login, error format, OpenAPI contract
│   │
│   ├── web/                              # Next.js App Router shell
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── next.config.ts
│   │   ├── tailwind.config.ts            # Wired to packages/shared design tokens
│   │   ├── Dockerfile
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── layout.tsx            # Inter font, QueryClientProvider, theme surface
│   │   │   │   ├── globals.css
│   │   │   │   ├── page.tsx              # Redirect/status shell checking /api/v1/health
│   │   │   │   └── login/
│   │   │   │       └── page.tsx          # Minimal shell wired to generated TS client (login smoke check)
│   │   │   └── lib/
│   │   │       └── api-client.ts         # Wrapper over packages/shared generated TS client
│   │   └── tests/                        # Smoke/build/typecheck tests
│   │
│   └── mobile/                           # Flutter Android shell
│       ├── pubspec.yaml                  # flutter_riverpod, dio, geolocator, flutter_secure_storage, go_router
│       ├── analysis_options.yaml         # Strict lints
│       ├── android/                      # Android Gradle config (applicationId, minSdk, targetSdk)
│       ├── lib/
│       │   ├── main.dart
│       │   ├── core/
│       │   │   ├── theme/
│       │   │   │   └── app_theme.dart    # Material 3 theme using Section 11 design tokens
│       │   │   ├── router/
│       │   │   │   └── app_router.dart   # go_router skeleton
│       │   │   └── network/
│       │   │       └── api_client.dart   # dio + generated Dart client + secure storage wiring
│       │   └── features/
│       │       └── health/
│       │           └── splash_screen.dart # Minimal shell verifying API /health connectivity
│       └── test/
│           └── widget_test.dart          # Shell smoke widget test
```

---

## 6. Dependencies & Complete Dependency Approval Matrix (Section 3 & Section 18.5)

**Strict Dependency Governance Rule (Section 18.5):**
- No additional libraries beyond the approved Roadmap Section 3 stack are introduced, and no technology substitutions are permitted.
- **No dependency may be installed before its required approval.**
- Every package not explicitly named verbatim in Roadmap Section 3 requires a written ADR in `docs/adr/` (need, alternatives, licence, maintenance, size) **approved by the project owner before `pnpm install` / `flutter pub add` is executed**.

### Complete Planned Dependency Approval Matrix

| Package / Dependency | Workspace Target | Explicitly Included in Roadmap Section 3? | ADR Required? | Owner Approval Required Before Install? | Notes / ADR Reference |
| --- | --- | --- | --- | --- | --- |
| `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`, `reflect-metadata`, `rxjs` | `apps/api` | **Yes** (`NestJS (TypeScript)`) | No | No (approved via Section 3) | Core NestJS framework runtime |
| `@nestjs/swagger` | `apps/api` | **Yes** (`REST + OpenAPI (Swagger)`) | No | No (approved via Section 3) | OpenAPI spec generation |
| `class-validator` | `apps/api` | **Yes** (`class-validator`) | No | No (approved via Section 3) | DTO validation |
| `class-transformer`, `@nestjs/config`, `@nestjs/jwt`, `helmet` | `apps/api` | **Supporting** (implied by NestJS validation, config, JWT auth, Helmet security in Sections 3 & 10) | **Yes** | **Yes** | Covered in `ADR-0002` before install |
| `argon2` | `apps/api` | **Yes** (`argon2id password hashing`) | No (usage documented in `ADR-0002`) | No (approved via Section 3) | Password hashing |
| `prisma`, `@prisma/client` | `apps/api` | **Yes** (`Prisma ORM with migrations`) | No | No (approved via Section 3) | PostgreSQL ORM & migrations |
| `bullmq` | `apps/api` | **Yes** (`Redis + BullMQ`) | No | No (approved via Section 3) | Job queue |
| `ioredis` | `apps/api` | **Supporting** (Redis client backing health check & BullMQ) | **Yes** | **Yes** | Covered in `ADR-0003` before install |
| `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner` | `apps/api` | **Supporting** (`S3-compatible object storage`, signed URLs in Section 3) | **Yes** | **Yes** | Covered in `ADR-0003` before install |
| `nodemailer` | `apps/api` | **Supporting** (`SMTP` / Mailpit `MessageGateway` adapter in Section 3) | **Yes** | **Yes** | Covered in `ADR-0003` before install |
| `zod` | `packages/shared`, `apps/api`, `apps/web` | **Yes** (`React Hook Form + Zod`; shared validation schema in Section 6.1) | No | No (approved via Section 3 & 6.1) | Single validation source |
| `openapi-typescript`, `openapi-fetch` | `packages/shared` | **No** (OpenAPI TS client codegen tool) | **Yes** | **Yes** | Covered in `ADR-0001` before install |
| Dart OpenAPI client generator (`openapi-generator-cli` or equivalent) | `packages/shared` | **No** (OpenAPI Dart client codegen tool) | **Yes** | **Yes** | Covered in `ADR-0001` before install |
| `jest`, `@nestjs/testing`, `supertest`, `ts-jest`, `tsx`, `eslint`, `prettier`, `typescript` | Root / `apps/api` / `packages/shared` | **Supporting** (CI lint/test/build + TypeScript toolchain) | **Yes** | **Yes** | Covered in `ADR-0001` before install |
| `next`, `react`, `react-dom`, `tailwindcss`, `@tanstack/react-query`, `react-hook-form` | `apps/web` | **Yes** (`Next.js`, `Tailwind CSS`, `TanStack Query`, `React Hook Form`) | No | No (approved via Section 3) | Core web stack |
| `@hookform/resolvers` | `apps/web` | **Supporting** (bridges `react-hook-form` + `zod`) | **Yes** | **Yes** | Covered in `ADR-0001` before install |
| `flutter_riverpod`, `dio`, `geolocator`, `flutter_secure_storage`, `go_router` | `apps/mobile` | **Yes** (`Riverpod`, `dio`, `geolocator`, `flutter_secure_storage`, `go_router`) | No | No (approved via Section 3) | Core Android Flutter stack |

*(No XLSX library is added in Phase 0; it is deferred to Phase 2 ADR per Section 3 and `OQ-15`. Puppeteer is deferred to Phase 6 when payslip PDF generation is built.)*

---

## 7. Docker Compose Services, Image Versioning, Networking & Health Checks

`docker-compose.yml` defines a dedicated internal bridge network (`hrms-net`) and persistent named volumes (`pgdata`, `redisdata`, `miniodata`). Every infrastructure service includes a Docker `healthcheck` so downstream services and tests wait on `condition: service_healthy`.

### 7.1 Selected Pinned Image Versions (Zero `:latest` Tags)

All container images and Dockerfile base images use explicitly pinned, compatible versions (no mutable `:latest` tags):

| Service / Dockerfile | Selected Image & Version | Compatibility / Rationale |
| --- | --- | --- |
| `postgres` | `postgres:16.8-alpine` | Satisfies PostgreSQL 15+ requirement (Section 3); pinned patch release on Alpine. |
| `redis` | `redis:7.4.0-alpine` | Compatible with BullMQ and `ioredis`; pinned patch release on Alpine. |
| `minio` | `quay.io/minio/minio:RELEASE.2025-10-15T17-29-55Z` | Immutable MinIO release tag (uses `quay.io/minio` upstream registry). |
| `minio-init` | `quay.io/minio/mc:RELEASE.2025-08-13T08-35-41Z` | Immutable MinIO Client release tag matching `minio` server API. |
| `mailpit` | `axllent/mailpit:v1.24.2` | Pinned Mailpit patch release for local SMTP + web UI testing. |
| `api` / `web` base image | `node:22.16.0-alpine3.22` | Pinned Node 22 LTS Alpine image matching `.nvmrc` (`22.16.0`). |

### 7.2 Service Topology & Verified Health Checks

Every container health check uses a binary verified to exist inside its selected image (never assuming `curl` or `wget` in minimal/distroless images):

| Service | Image | Host Port Mapping | Health Check (Verified Binary) | Notes |
| --- | --- | --- | --- | --- |
| `postgres` | `postgres:16.8-alpine` | `127.0.0.1:5432:5432` | `["CMD-SHELL", "pg_isready -U \"$$POSTGRES_USER\" -d \"$$POSTGRES_DB\""]` (`interval: 5s, timeout: 3s, retries: 10`) | Uses native `pg_isready`; `TZ=UTC` enforced (Section 4). |
| `redis` | `redis:7.4.0-alpine` | `127.0.0.1:6379:6379` | `["CMD", "redis-cli", "ping"]` (`interval: 5s, timeout: 3s, retries: 10`) | Uses native `redis-cli`; AOF persistence enabled (`--appendonly yes`). |
| `minio` | `quay.io/minio/minio:RELEASE.2025-10-15T17-29-55Z` | `127.0.0.1:9000:9000` (S3), `127.0.0.1:9001:9001` (Console) | `["CMD-SHELL", "exec 3<>/dev/tcp/127.0.0.1/9000 && printf 'GET /minio/health/live HTTP/1.1\\r\\nHost: localhost\\r\\nConnection: close\\r\\n\\r\\n' >&3 && grep -q '200 OK' <&3"]` *(fallback verified in Section 7.4 if UBI-micro omits `/dev/tcp`: wait via `minio-init` `mc` polling)* | `curl` and `wget` are absent on MinIO UBI-micro images, so `curl` is not used. |
| `minio-init` | `quay.io/minio/mc:RELEASE.2025-08-13T08-35-41Z` | — (run-once init) | Depends on `minio` healthy/started | Polls `mc alias set local http://minio:9000 "$MINIO_ROOT_USER" "$MINIO_ROOT_PASSWORD"` until ready, creates private bucket (`${S3_BUCKET}`), sets anonymous access `none`, enables default SSE-S3 encryption (`mc encrypt set sse-s3`), and exits `0`. |
| `mailpit` | `axllent/mailpit:v1.24.2` | `127.0.0.1:1025:1025` (SMTP), `127.0.0.1:8025:8025` (UI) | `["CMD", "/mailpit", "readyz"]` (`interval: 5s, timeout: 3s, retries: 10`) | Uses Mailpit's native Go `/mailpit readyz` subcommand (`curl`/`wget` are not packaged in `axllent/mailpit`). |
| `api` | Build `./apps/api/Dockerfile` | `127.0.0.1:3001:3001` | `["CMD", "node", "-e", "fetch('http://127.0.0.1:3001/api/v1/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]` | Uses Node 22 built-in `fetch`; depends on `postgres`, `redis`, `minio`, `minio-init` (`service_completed_successfully`), `mailpit`. |
| `web` | Build `./apps/web/Dockerfile` | `127.0.0.1:3000:3000` | `["CMD", "node", "-e", "fetch('http://127.0.0.1:3000').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]` | Uses Node 22 built-in `fetch`; depends on `api` healthy. |

### 7.3 Container vs. Host-Machine Networking Rules

The `api` and `web` containers **must never** connect to infrastructure services (or to each other on server-side paths) using `localhost` or `127.0.0.1`:

| Target Service | Docker-Internal Endpoint (inside `api` / `web` / `minio-init` containers) | Host-Machine Endpoint (Windows host dev, Prisma CLI, browser, Mailpit UI) |
| --- | --- | --- |
| **PostgreSQL** | `postgres:5432` | `localhost:5432` |
| **Redis** | `redis:6379` | `localhost:6379` |
| **MinIO S3 API** | `http://minio:9000` | `http://localhost:9000` |
| **Mailpit SMTP** | `mailpit:1025` | `localhost:1025` |
| **Backend API** | `http://api:3001/api/v1` (used by `web` server-side `INTERNAL_API_BASE_URL`) | `http://localhost:3001/api/v1` (used by browser `NEXT_PUBLIC_API_BASE_URL`; Android emulator uses `http://10.0.2.2:3001/api/v1`) |

*(Note: Container self-healthchecks probe `127.0.0.1:<own-port>` inside their own container only; all cross-container traffic uses Docker Compose service DNS names on `hrms-net`.)*

### 7.4 Infrastructure Compatibility Verification Steps (Executed in Phase 0)

Before declaring Phase 0 infrastructure ready, run and record evidence for each check:

1. **PostgreSQL image availability & connectivity:**
   - Pull `postgres:16.8-alpine` (`docker compose pull postgres`), start it, confirm `pg_isready` passes, and verify Prisma connects from host (`localhost:5432`) and from inside `api` container (`postgres:5432` via `SELECT 1`).
2. **Redis connectivity:**
   - Pull `redis:7.4.0-alpine`, start it, confirm `redis-cli ping` returns `PONG`, and verify `ioredis` connects from both host (`localhost:6379`) and inside `api` container (`redis:6379`).
3. **MinIO server/client compatibility & health check verification:**
   - Pull `quay.io/minio/minio:RELEASE.2025-10-15T17-29-55Z` and `quay.io/minio/mc:RELEASE.2025-08-13T08-35-41Z`.
   - Verify the MinIO container health check probe executes cleanly inside the running `minio` container (and if UBI-micro shell lacks `/dev/tcp`, fall back to `minio-init` `mc` polling without introducing extra dependencies).
   - Verify `minio-init` (`mc`) connects cleanly to `http://minio:9000` with zero API/protocol errors.
4. **MinIO private bucket creation:**
   - Confirm `minio-init` exits `0`, bucket `${S3_BUCKET}` exists (`mc ls local/${S3_BUCKET}`), anonymous policy is `none` (`mc anonymous get local/${S3_BUCKET}`), and `curl -i http://localhost:9000/${S3_BUCKET}/probe.txt` returns `HTTP 403 Forbidden`.
5. **SSE-S3 encryption verification:**
   - Confirm `mc encrypt info local/${S3_BUCKET}` reports default `SSE-S3` encryption enabled, and upload/head a smoke test object (subsequently deleted) confirming `ServerSideEncryption: AES256` metadata is returned.
6. **Mailpit SMTP connectivity:**
   - Confirm `axllent/mailpit:v1.24.2` passes `/mailpit readyz`, `DevMessageGatewayService` sends a test email via `mailpit:1025` (inside container) / `localhost:1025` (from host), and the message is visible in Mailpit API/UI on `http://localhost:8025`.
7. **API connectivity to all infrastructure services:**
   - Call `GET http://localhost:3001/api/v1/health` against the running `api` container and verify the response reports `ok` for `postgres` (`postgres:5432`), `redis` (`redis:6379`), and `minio` (`http://minio:9000` bucket head check), with zero `localhost` lookups in `api` container logs.

---

## 8. Prisma Initialization & Migration Strategy

1. **Schema Coverage (`apps/api/prisma/schema.prisma`):**
   - Model the full Section 5 PostgreSQL schema upfront in the baseline schema so all Phase 1–7 foreign keys, enums, soft-delete columns (`deleted_at`), UTC timestamps (`@db.Timestamptz(6)`), and integer paise (`Int` / `BigInt`) types are structurally consistent from day one.
   - Include all Section 5 enums (`Role`, `UserStatus`, `AttendanceStatus`, `AttendanceSource`, `CorrectionStatus`, `AccrualFrequency`, `HalfDaySession`, `LeaveStatus`, `WeekoffStatus`, `ApprovalEntityType`, `ApprovalStatus`, `ApprovalStepRole`, `ApprovalDecision`, `PayrollRunStatus`, `PayrollAdjustmentKind`, `PaymentStatus`, `ReimbursementStatus`, `EmployeeDocumentCategory`, `FilePurpose`) and all Section 5 indexes.
2. **Custom SQL Constraints in Initial Migration (`0001_init/migration.sql`):**
   - Prisma's schema DSL does not natively express partial unique indexes; therefore, after generating the base SQL via `prisma migrate dev --create-only`, append reviewed SQL constraints to `0001_init/migration.sql` before applying:
     - Case-insensitive unique `email` among non-deleted users (`CREATE UNIQUE INDEX users_email_active_uq ON users (LOWER(email)) WHERE email IS NOT NULL AND deleted_at IS NULL;` — `OQ-09`).
     - Unique active week-off request per `(user_id, week_start_date)` where status is `PENDING_HR` or `APPROVED` (`deleted_at IS NULL`).
     - Ensure `audit_logs` has no `deleted_at` column (append-only, Section 4 & 5).
3. **Migration Rules (Section 18.4):**
   - Forward-only migrations only; once committed/applied, never edit `0001_init/migration.sql` — add a new migration for any change.
   - Test migrations against a clean database (`prisma migrate reset --force` in local/CI ephemeral DB, never production) and verify `prisma migrate deploy` idempotency.
4. **Development/CI Seed (`apps/api/prisma/seed.ts`) vs. Production Initialization Safeguard:**
   - **Development & CI Seed (`prisma/seed.ts`) — Strictly Non-Production:**
     - **Hard production abort:** `seed.ts` **must abort immediately with non-zero exit** if `NODE_ENV === 'production'`.
     - Reads `SEED_ADMIN_PASSWORD` from env (throws if missing or < 8 chars / violates password policy) and hashes with `argon2id`.
     - Upserts an explicitly identified development-only `Location` (`name = 'DEV_ONLY_OFFICE (DO NOT USE IN PROD)'`, `latitude = 0.0, longitude = 0.0`, `radius_m = 100`, `is_active = true`) and default `Department` (`Administration`) so `ADMIN001` satisfies `OQ-16` mandatory fields in local/CI environments only.
     - Upserts `User` `employee_code = 'ADMIN001'` (`role = ADMIN`, `status = ACTIVE`, `must_change_password = true`, linked to the dev location/department). Never logs the plaintext password.
     - Upserts all Section 13 `settings` keys/defaults, default `leave_types` (`CASUAL` 12, `SICK` 12, `EARNED` 15, `LOP` unpaid/not quota-limited), and `weekoff_policy`.
   - **Production Initialization (`prisma/prod-init.ts`) — Separate, Explicitly Authorised Procedure:**
     - Production must **never** automatically create an administrator (`ADMIN001`) or activate a placeholder organisation location merely because `SEED_ADMIN_PASSWORD` or `SEED_ORG_LOCATION_*` environment variables exist in the runtime environment, nor run seeding automatically on application startup.
     - Production bootstrap is an **independent, manual, explicitly authorised one-time runbook step** requiring:
       1. Explicit CLI invocation with an authorization flag (`--confirm-production-init`) and `NODE_ENV=production`.
       2. Explicit project-owner-approved real office coordinates (`PROD_INIT_LOCATION_NAME`, `PROD_INIT_LOCATION_LAT`, `PROD_INIT_LOCATION_LNG`, `PROD_INIT_LOCATION_RADIUS_M`) — rejecting `0.0, 0.0` or placeholder names.
       3. Explicit one-time `SEED_ADMIN_PASSWORD` supplied from the production secret store for initial `ADMIN001` creation (forcing password change on first login) and removed from routine app runtime env afterward.
       4. Idempotent initialization of Section 13 `settings`, `leave_types`, and `weekoff_policy` only.

---

## 9. Shared Package Structure (`packages/shared`)

`packages/shared` is built as a workspace library consumed by `apps/api`, `apps/web`, and (via generated Dart tokens + API client) `apps/mobile`:

1. **`design-tokens/`**:
   - `tokens.json`: Exact colors (`#1F4EA3`, `#163A7A`, `#16A394`, `#2E7D32`, `#ED8B00`, `#C62828`, `#F6F8FB`, `#FFFFFF`, `#1B2430`, `#5E6B7A`, `#E1E6EE`, `#6A4FB3`), typography (`Inter`/`Roboto`, scale `12/14/16/20/24/32`), spacing (`4/8/16/24`), radii (`12`, `8`), elevation (`1–2`), and status-to-color mapping (Section 11).
   - TS export for Tailwind (`apps/web`) and generated Dart `AppTokens` class for `apps/mobile`.
2. **`enums/`**:
   - All Section 5 & Section 12 enums, explicitly including v2.0 additions: `FilePurpose` (`LEAVE_ATTACHMENT`, `REIMBURSEMENT_BILL`, `PAYSLIP`, `PAYOUT_EXPORT`, `EMPLOYEE_DOCUMENT`), `EmployeeDocumentCategory` (`IDENTITY`, `ADDRESS_PROOF`, `EDUCATIONAL_CERTIFICATE`, `EMPLOYMENT_AGREEMENT`, `JOINING_DOCUMENT`, `OTHER`), and `AgeingBand` (`NORMAL`, `AGEING`, `OVERDUE`).
3. **`validation/`**:
   - Section 6.1 shared Zod schema:
     - `employee_code` (trim, uppercase, `^[A-Z0-9][A-Z0-9_-]{2,19}$`)
     - `name` (1–100), `designation` (≤ 100), `emergency_contact_name` (≤ 100), `emergency_contact_relation` (≤ 50)
     - `email` (lowercase, valid format), `phone` (E.164 normalization adding `+91` to 10-digit Indian numbers), superRefine requiring at least one of `email` or `phone`
     - `date_of_exit >= date_of_joining`
     - `department_id`, `primary_location_id`, `role`, `manager_id`
4. **`constants/`**:
   - Setting keys (Section 13), API error codes (Section 9, including v2.0 codes), Indian currency/date formatting constants.
5. **`openapi/` & `generated/`**:
   - `openapi/openapi.json`: Emitted from NestJS Swagger script (`pnpm --filter api openapi:export`).
   - `generated/ts/`: Generated TypeScript types + fetch client used by `apps/web`.
   - `generated/dart/`: Generated Dart API client package referenced by `apps/mobile/pubspec.yaml` via path dependency (`../../packages/shared/generated/dart`).

---

## 10. Environment Variable Requirements & Secret-Handling Rules

Only `.env.example` (containing non-secret placeholder documentation) is committed to Git. All real `.env` files and secrets are gitignored and never stored in source control.

### 10.1 Environment Configuration Matrix

| Variable | Windows Host Development (`pnpm dev` / Prisma CLI) | Docker Containers (`docker compose up` inside `hrms-net`) | GitHub Actions CI (`ubuntu-latest` job) | Production (Secret Store + Managed Infra) |
| --- | --- | --- | --- | --- |
| `NODE_ENV` | `development` | `development` | `test` | `production` |
| `PORT` | `3001` | `3001` | `3001` | `3001` (or platform-injected) |
| `WEB_ORIGIN` | `http://localhost:3000` | `http://localhost:3000` | `http://localhost:3000` | `https://<prod-web-domain>` |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:3001/api/v1` | `http://localhost:3001/api/v1` *(browser on host)* | `http://localhost:3001/api/v1` | `https://<prod-api-domain>/api/v1` |
| `INTERNAL_API_BASE_URL` | `http://localhost:3001/api/v1` | `http://api:3001/api/v1` *(SSR inside `web` container)* | `http://localhost:3001/api/v1` | Internal HTTPS/VPC API URL |
| `COMPANY_TIME_ZONE` | `Asia/Kolkata` | `Asia/Kolkata` | `Asia/Kolkata` | `Asia/Kolkata` |
| `DATABASE_URL` | `postgresql://<dev_user>:<dev_pass>@localhost:5432/hrms_dev?schema=public` | `postgresql://<dev_user>:<dev_pass>@postgres:5432/hrms_dev?schema=public` | `postgresql://ci_user:ci_pass@localhost:5432/hrms_ci_test?schema=public` | From secret store (`sslmode=require`) |
| `REDIS_URL` | `redis://localhost:6379` | `redis://redis:6379` | `redis://localhost:6379` | Managed TLS Redis URL from secret store |
| `S3_ENDPOINT` | `http://localhost:9000` | `http://minio:9000` | `http://localhost:9000` | Managed S3 endpoint (HTTPS) |
| `S3_REGION` / `S3_BUCKET` / `S3_FORCE_PATH_STYLE` | `ap-south-1` / `hrms-dev` / `true` | `ap-south-1` / `hrms-dev` / `true` | `ap-south-1` / `hrms-ci-test` / `true` | Managed region / prod private bucket / `false` (or per provider) |
| `S3_ACCESS_KEY` / `S3_SECRET_KEY` | Local `.env` MinIO creds (gitignored) | Local `.env` MinIO creds via Compose env | Ephemeral CI-only MinIO creds | IAM role / secret store (never static in repo) |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Local `.env` random ≥32-char strings | Passed via `.env` (gitignored) | Ephemeral CI-only random strings in workflow `env` | Secret store (≥32-byte high-entropy secrets) |
| `JWT_ACCESS_TTL` / `JWT_REFRESH_TTL_DAYS` | `15m` / `30` | `15m` / `30` | `15m` / `30` | `15m` / `30` |
| `BANK_ENCRYPTION_KEY` | Local `.env` 32-byte key (hex/base64) | Passed via `.env` (gitignored) | Ephemeral CI-only 32-byte test key | Secret store / KMS-backed key |
| `SEED_ADMIN_PASSWORD` | Local `.env` strong temp password (`seed.ts`) | Passed via `.env` (gitignored) (`seed.ts`) | Ephemeral CI-only test password (`seed.ts`) | **Not set in routine app runtime**; supplied one-time only to manual `prod-init.ts --confirm-production-init` |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_FROM` | `localhost` / `1025` / `noreply@hrms.local` | `mailpit` / `1025` / `noreply@hrms.local` | `localhost` / `1025` (or console adapter in CI) | Managed SMTP/SES credentials from secret store |
| `PROD_INIT_LOCATION_*` | Not used (`seed.ts` uses `DEV_ONLY_OFFICE`) | Not used (`seed.ts` uses `DEV_ONLY_OFFICE`) | Not used (`seed.ts` uses `DEV_ONLY_OFFICE`) | **Mandatory owner-approved real coordinates** supplied one-time to manual `prod-init.ts --confirm-production-init` |

### 10.2 Secret-Handling Rules (Sections 6, 10, 18)
1. **Never commit secrets:** `.env`, `.env.local`, `.env.*.local`, keystores, and secret files are strictly gitignored.
2. **Fail-fast config validation:** `apps/api` validates all required env vars at boot; refuses to start if `JWT_*`, `DATABASE_URL`, `BANK_ENCRYPTION_KEY`, or `S3_*` are missing or invalid.
3. **Log redaction:** `AppLoggerService` explicitly strips `password`, `temporaryPassword`, `otp`, `token`, `authorization`, `cookie`, `bank_account_no`, and signed URLs from all logs.
4. **No default hardcoded production secrets:** No fallback `|| 'secret'` in TypeScript code.
5. **Production separation:** Production runs with `NODE_ENV=production`, real TLS/HTTPS origins, managed secret injection, and **never** auto-creates `ADMIN001` or a location at boot (even if bootstrap env vars are present); initialization happens solely via the explicitly authorised `prod-init.ts` runbook.

---

## 11. Governance Documents Seeded in Phase 0

1. **`docs/PROGRESS.md`** (exact Section 18.6 format): tracks Phase 0 items, acceptance criteria pass/fail with command evidence, decisions, and handoff notes.
2. **`docs/OPEN_QUESTIONS.md`** (exact Section 18.7 format): seeded verbatim with all 17 open questions (`OQ-01` through `OQ-17`) from Section 19, recording defaults applied and flagging `OQ-11` and `OQ-12` for owner decision before production / Phase 6 respectively.
3. **`docs/adr/`**:
   - `ADR-0001-monorepo-tooling.md`: records OpenAPI TS/Dart client generation tool choice, `@hookform/resolvers`, TypeScript/lint/test tooling, and exact `pnpm@10.11.0` workspace setup (approved before installation per Section 18.5).
   - `ADR-0002-security-crypto.md`: records `@nestjs/config`, `@nestjs/jwt`, `class-transformer`, `helmet`, plus `argon2` + Node `crypto` AES-256-GCM usage (approved before installation per Section 18.5).
   - `ADR-0003-infra-adapters.md`: records `ioredis`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, and `nodemailer` (Mailpit SMTP adapter) (approved before installation per Section 18.5).

---

## 12. CI Integration Testing Strategy (`.github/workflows/ci.yml`)

GitHub Actions runs on `ubuntu-latest` with pinned Node `22.16.0`, exact **`pnpm@10.11.0`** (`pnpm/action-setup` pinned to `10.11.0`, matching `packageManager`), and Java/Flutter setup, executing `lint`, `unit tests`, `integration tests`, and `build` checks:

1. **Provisioned Service Containers (`services:` block in CI job):**
   - `postgres`: `postgres:16.8-alpine`, port `5432:5432`, health check `--health-cmd="pg_isready -U ci_user -d hrms_ci_test" --health-interval=5s --health-timeout=3s --health-retries=10`.
   - `redis`: `redis:7.4.0-alpine`, port `6379:6379`, health check `--health-cmd="redis-cli ping" --health-interval=5s --health-timeout=3s --health-retries=10`.
   - `minio`: `quay.io/minio/minio:RELEASE.2025-10-15T17-29-55Z`, port `9000:9000` (without `--health-cmd="curl ..."` because `curl` is absent in MinIO UBI-micro). Instead, a dedicated CI readiness step on the `ubuntu-latest` runner waits on `curl -sf http://localhost:9000/minio/health/live`, followed by a setup step using `quay.io/minio/mc:RELEASE.2025-08-13T08-35-41Z` that creates the private `hrms-ci-test` bucket, removes anonymous access, and verifies SSE-S3 encryption.
2. **Test Database Isolation:**
   - Each CI job creates/targets an isolated ephemeral database `hrms_ci_test` inside the job-scoped `postgres` service container (never shared across runs or connected to dev/staging/prod).
   - Runs `pnpm --filter api prisma migrate deploy` against `hrms_ci_test` (verifying forward-only clean migration from scratch) and `pnpm --filter api prisma db seed` twice (verifying seed idempotency).
   - E2E/integration tests (`phase0.e2e-spec.ts`) run against `hrms_ci_test`, `redis://localhost:6379`, and `http://localhost:9000`, cleaning up any test-created rows/objects in `afterEach`/`afterAll` hooks.
3. **Cleanup:**
   - `if: always()` teardown step flushes temporary CI artifacts/test keys and stops any spawned processes; the GitHub Actions ephemeral runner discards all service containers (`postgres`, `redis`, `minio`) automatically upon job completion.

---

## 13. Phase 0 Acceptance Tests & Verification Matrix

Per Section 12 and Section 18.1–18.2, Phase 0 is complete **only** when every item below passes with recorded evidence in `docs/PROGRESS.md`:

| # | Acceptance Criterion (Roadmap Section 12) | Verification Method / Test |
| --- | --- | --- |
| 1 | `docker compose up` runs everything (`postgres`, `redis`, `minio`, `minio-init`, `mailpit`, `api`, `web`) | Run `docker compose up -d --build` and verify `docker compose ps` shows all long-running services `healthy` and `minio-init` exited `0`; verify `api` and `web` logs show service-DNS connections (`postgres:5432`, `redis:6379`, `minio:9000`, `mailpit:1025`) with zero `localhost` connections between containers. |
| 2 | CI green (`lint`, `test`, `build`) | Run local equivalents (`pnpm lint`, `pnpm test`, `pnpm build`, `flutter analyze`, `flutter test`) with exact `pnpm@10.11.0`, and verify GitHub Actions `.github/workflows/ci.yml` (with Postgres, Redis, and MinIO service containers) passes on push to branch. |
| 3 | `/health` responds | Integration test + live curl against `GET http://localhost:3001/api/v1/health` returns `200 OK` verifying Postgres, Redis, and MinIO reachability and all Section 7.4 infra checks pass. |
| 4 | Prisma schema + clean migration + idempotent seed + production safeguard | Run `prisma migrate deploy` on a clean DB + run `prisma db seed` twice; verify `ADMIN001`, default `settings`, `leave_types`, `weekoff_policy`, and `DEV_ONLY_OFFICE` exist with no duplicates, and verify `seed.ts` aborts when `NODE_ENV=production` while `prod-init.ts` refuses to run without `--confirm-production-init` and real coordinates. |
| 5 | Seed Admin (`ADMIN001`) can log in | Integration test (`phase0.e2e-spec.ts`) + live `POST /api/v1/auth/login` with `ADMIN001` & `SEED_ADMIN_PASSWORD` returns `200` + JWT access token + `mustChangePassword: true`; invalid password returns standard `{ code, message, details }` `401` error format. |
| 6 | Private MinIO bucket with encryption; anonymous access returns `403` | `curl -i http://localhost:9000/<bucket>/test` returns `403 Forbidden`; `mc encrypt info` and smoke object metadata confirm SSE-S3 encryption. |
| 7 | `docs/PROGRESS.md`, `docs/OPEN_QUESTIONS.md`, `docs/adr/` exist and list `OQ-01`–`OQ-17` | Automated check / inspection confirming all 3 paths exist and `OQ-01` through `OQ-17` are present with Section 18.7 fields. |
| 8 | `packages/shared` enums, validation schema, design tokens, and generated clients | Unit test suite (`shared-validation.spec.ts`) testing Section 6.1 rules (`employee_code`, E.164 `+91`, email/phone requirement, exit date ≥ joining date) + OpenAPI export + TS & Dart client build/typecheck (`apps/web` `next build`, `apps/mobile` `flutter analyze && flutter test && flutter build apk --debug`). |
| 9 | Error format & secret redaction | Unit + integration tests confirming invalid DTOs return `{ code, message, details }` and logs never contain `SEED_ADMIN_PASSWORD` or JWT secrets. |

---

## 14. Risks & Open Questions for Phase 0

| Risk / Question | Impact | Mitigation |
| --- | --- | --- |
| **Workstation missing Docker & `pnpm`** | Blocks all Phase 0 container, DB, and workspace tasks | Install Docker Desktop + exact `pnpm@10.11.0` before starting Phase 0 implementation. |
| **`flutter --version` exited `1` in non-interactive audit** | Blocks Android shell build verification | Run `flutter doctor -v` before scaffolding `apps/mobile`. |
| **Node `v24.20.0` native binding compatibility (`argon2`) & `pnpm` v10 build-script policy** | Could fail `pnpm install` if prebuilt binary is missing or postinstall scripts are blocked | Allowlist `argon2` and `@prisma/engines`/`prisma` in `pnpm.onlyBuiltDependencies`; switch workstation to Node `22.16.0` LTS if native compilation fails. |
| **MinIO UBI-micro shell `/dev/tcp` & `quay.io` pull availability** | MinIO container healthcheck could fail if `bash`/TCP redirection is stripped, or `quay.io` registry policy changes | Test `quay.io/minio/minio:RELEASE.2025-10-15T17-29-55Z` pull and container probe during Phase 0 Step 1 (Section 7.4); fall back to `minio-init` `mc` polling if `/dev/tcp` is absent in UBI-micro. |
| **Phase 0 vs Phase 1 Auth boundary** | Phase 0 acceptance requires "seed Admin can log in", while full Auth is Phase 1 | Implement only `POST /api/v1/auth/login` (with `argon2id` verify + JWT access token) in Phase 0; keep refresh rotation, CSRF, OTP, lockout, and consent in Phase 1. |
| **Dev-only seed location & production initialization boundary** | Placeholder coordinates or auto-seeding could compromise production attendance or admin security | `seed.ts` aborts in `production`; production requires manual `prod-init.ts --confirm-production-init` with owner-approved coordinates. |
| **ADR-before-install governance (Section 18.5)** | Installing any non-Section-3 package before owner approval violates governance | Author `ADR-0001`, `ADR-0002`, and `ADR-0003` first and obtain explicit project-owner approval before running `pnpm install`. |
