# ADR-0002: Backend Configuration, JWT, Security Headers & Crypto Packages

**Date:** 2026-12-18  
**Phase:** Phase 0 — Foundation  
**Status:** PROPOSED (Awaiting Project Owner Approval Before Installation)  
**Governing Rules:** `HRMS_MVP_Master_Roadmap_v2.0.md` Sections 3, 6, 10, 18.5; `docs/plans/phase-0.md` Section 6

---

## Context & Need

Roadmap Sections 3 and 10 mandate typed configuration, JWT access/refresh tokens, `argon2id` password hashing, DTO validation (`class-validator`), Helmet security headers, and AES-256-GCM encryption for bank account numbers. NestJS requires small official supporting packages to wire these capabilities cleanly without reinventing HTTP header hardening, JWT signing, or DTO transformation.

## Packages Covered by This ADR

| Package | Workspace | Purpose | Licence | Maintenance | Size / Footprint |
| --- | --- | --- | --- | --- | --- |
| `@nestjs/config` | `apps/api` | Loads & validates environment variables via `env.validation.ts` | MIT | Official NestJS core module | ~40 KB |
| `@nestjs/jwt` | `apps/api` | Signs and verifies JWT access tokens (15m TTL) | MIT | Official NestJS core module | ~30 KB |
| `class-transformer` | `apps/api` | Required peer dependency of `class-validator` / NestJS `ValidationPipe` | MIT | TypeStack (paired with `class-validator`) | ~95 KB |
| `helmet` | `apps/api` | Sets HTTP security headers required by Section 10 | MIT | Widely maintained Express/Node security standard | ~25 KB |
| `argon2` | `apps/api` | `argon2id` password hashing (explicitly required by Section 3) | MIT | Active (`node-argon2`), N-API native addon | ~1.5 MB native prebuild |
| Node built-in `node:crypto` | `apps/api` | AES-256-GCM encryption/decryption for bank details (zero third-party package) | Node.js core | Built into Node.js runtime | 0 B extra |

## Alternatives Considered

1. **AES-256-GCM encryption:** Using third-party wrapper libraries (`crypto-js`, `node-forge`) vs. Node.js built-in `node:crypto`. Built-in `node:crypto` is chosen for zero external dependencies and native OpenSSL backing.
2. **Security headers & JWT:** Hand-coding Express header middleware or custom HMAC/JWT verification vs. `helmet` and `@nestjs/jwt`. Official packages prevent subtle header/algorithm-confusion bugs.
3. **Config loading:** Direct `process.env` access vs. `@nestjs/config` with Zod validation. `@nestjs/config` provides fail-fast boot validation and DI testability.

## Decision

Adopt `@nestjs/config`, `@nestjs/jwt`, `class-transformer`, `helmet`, `argon2`, and built-in `node:crypto`. Install only after project-owner approval.

## Consequences

- `pnpm.onlyBuiltDependencies` in root `package.json` will explicitly allowlist `argon2` and `@prisma/engines`/`prisma` under `pnpm@10.11.0`.
- If `argon2` prebuilt binary installation fails on `Node v24.20.0`, standardize workstation on `Node 22.16.0` LTS as planned in `docs/plans/phase-0.md` Section 3.
