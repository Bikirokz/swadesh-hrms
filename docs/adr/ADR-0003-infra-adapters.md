# ADR-0003: Infrastructure Client Adapters (Redis, S3/MinIO, SMTP Mailpit)

**Date:** 2026-12-18  
**Phase:** Phase 0 — Foundation  
**Status:** PROPOSED (Awaiting Project Owner Approval Before Installation)  
**Governing Rules:** `HRMS_MVP_Master_Roadmap_v2.0.md` Sections 3, 6.4, 12, 18.5; `docs/plans/phase-0.md` Section 6

---

## Context & Need

Roadmap Section 3 specifies Redis + BullMQ, S3-compatible private object storage (MinIO in local dev) with short-lived signed URLs, and a `MessageGateway` adapter supporting SMTP/SES and Mailpit in local dev. To verify `/api/v1/health` and `MessageGateway` in Phase 0, concrete TypeScript client SDKs are needed for Redis, S3, and SMTP.

## Packages Covered by This ADR

| Package | Workspace | Purpose | Licence | Maintenance | Size / Footprint |
| --- | --- | --- | --- | --- | --- |
| `ioredis` | `apps/api` | Redis TCP client used by BullMQ and `/api/v1/health` `PING` check | MIT | Industry-standard Node Redis client (required peer/backing client for `bullmq`) | ~350 KB |
| `@aws-sdk/client-s3` | `apps/api` | S3-compatible client for MinIO (local/CI) and S3 (prod), bucket/head checks & object ops | Apache-2.0 | Official AWS SDK v3 (modular) | ~1.8 MB (modular v3 client) |
| `@aws-sdk/s3-request-presigner` | `apps/api` | Generates ≤ 300s pre-signed URLs for private bucket objects | Apache-2.0 | Official AWS SDK v3 | ~30 KB |
| `nodemailer` | `apps/api` | Standard SMTP transport for `DevMessageGatewayService` -> Mailpit (`mailpit:1025` / `localhost:1025`) and production SMTP | MIT-0 | Official Node.js SMTP standard library | ~480 KB |

## Alternatives Considered

1. **S3 Client:** `minio` JS SDK vs. `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`. Official AWS SDK v3 (`forcePathStyle: true` for MinIO) works identically against both local MinIO and production AWS/S3-compatible object stores without vendor lock-in.
2. **Redis Client:** `node-redis` vs. `ioredis`. `bullmq` natively relies on `ioredis`, so sharing `ioredis` avoids two competing Redis clients.
3. **SMTP Client:** Raw TCP socket SMTP code vs. `nodemailer`. `nodemailer` is lightweight, zero-bloat, MIT-0 licensed, and handles TLS/STARTTLS/auth cleanly for both Mailpit and production SMTP.

## Decision

Adopt `ioredis`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, and `nodemailer`. Install only after project-owner approval.

## Consequences

- `apps/api` interacts with MinIO and production S3 via one uniform AWS SDK v3 adapter.
- `MessageGateway` stays decoupled behind `message-gateway.interface.ts` so production SES or India DLT SMS providers can be plugged in without touching callers.
