# ADR-0001: Monorepo Tooling, OpenAPI Client Generation & TypeScript/Web Support Packages

**Date:** 2026-12-18  
**Phase:** Phase 0 — Foundation  
**Status:** PROPOSED (Awaiting Project Owner Approval Before Installation)  
**Governing Rules:** `HRMS_MVP_Master_Roadmap_v2.0.md` Sections 3, 4, 6.1, 9, 18.5; `docs/plans/phase-0.md` Section 6

---

## Context & Need

Roadmap Section 3 fixes the technology stack (`pnpm` workspace, NestJS, Next.js + React Hook Form + Zod, Flutter + `dio`, OpenAPI-generated web/mobile clients) without naming the specific OpenAPI code-generation CLI, form-Zod resolver bridge, or standard TypeScript lint/test devDependencies. Per Section 18.5, these packages require project-owner approval via ADR before installation.

## Packages Covered by This ADR

| Package | Workspace | Purpose | Licence | Maintenance | Size / Footprint |
| --- | --- | --- | --- | --- | --- |
| `openapi-typescript` (dev) | `packages/shared` | Generates strict TypeScript types from `openapi.json` | MIT | Actively maintained (OpenAPI 3.0/3.1 standard) | Dev-only (~2 MB unpack; zero runtime footprint) |
| `openapi-fetch` | `packages/shared` | Lightweight typed `fetch` wrapper consuming `openapi-typescript` schemas | MIT | Actively maintained (same org as `openapi-typescript`) | ~6 KB min+gzip runtime |
| `@openapitools/openapi-generator-cli` (dev) | `packages/shared` | Generates typed `dart-dio` API client for `apps/mobile` from `openapi.json` (uses verified OpenJDK 17) | Apache-2.0 | Official OpenAPITools project, active releases | Dev-only CLI wrapper (~18 MB JAR cached on dev/CI; zero mobile runtime bloat) |
| `@hookform/resolvers` | `apps/web` | Connects `react-hook-form` to shared Zod schemas (`packages/shared`) | MIT | Official React Hook Form project | ~15 KB min+gzip |
| `typescript`, `eslint`, `prettier`, `tsx`, `jest`, `ts-jest`, `@nestjs/testing`, `supertest` (dev) | Root / `apps/api` / `packages/shared` | TypeScript compilation, linting, formatting, unit & HTTP integration tests | Apache-2.0 / MIT | Core ecosystem standard tools | Dev/CI-only (zero production bundle impact) |

## Alternatives Considered

1. **OpenAPI TypeScript client:**
   - *Alternative A:* `orval` or `openapi-generator` (`typescript-fetch`) — heavier generated code and runtime overhead.
   - *Selected:* `openapi-typescript` + `openapi-fetch` for minimal bundle size, zero codegen runtime boilerplate, and native `fetch` compatibility in Next.js App Router.
2. **OpenAPI Dart client:**
   - *Alternative A:* Hand-written `dio` wrapper — violates Section 4 requirement ("web/mobile API clients are generated from [the OpenAPI spec]").
   - *Alternative B:* `swagger_parser` (Dart pub dev_dependency) — smaller, no Java required, but less mature on some OpenAPI 3.0 constructs than OpenAPITools `dart-dio`.
   - *Selected:* `@openapitools/openapi-generator-cli` (`dart-dio` generator), leveraging OpenJDK 17.0.21 already verified on the workstation and available in GitHub Actions `ubuntu-latest`.
3. **Form Zod integration:**
   - *Alternative:* Manual `zod.safeParse` inside `onSubmit` — duplicates error mapping across every form.
   - *Selected:* `@hookform/resolvers` (official adapter for `react-hook-form` + `zod`).

## Decision

Adopt the packages listed above, using exact `pnpm@10.11.0` workspace management (`packageManager: "pnpm@10.11.0"`). Install only after project-owner approval.

## Consequences

- `apps/web` and `apps/mobile` stay strictly synced with NestJS OpenAPI contracts via `pnpm --filter api openapi:export` + client generation scripts.
- Zero runtime dependencies added outside MIT/Apache-2.0 ecosystem standards.
