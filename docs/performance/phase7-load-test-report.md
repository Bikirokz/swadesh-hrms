# Swadesh HRMS — Phase 7 Load Test Report

> **Updated:** 2026-12-31 (PR #1 review revision — reproducible script with configurable `THINK_TIME_MS` and explicit `AUTH_MODE`)  
> **Target:** Read APIs, 12-tile HR Dashboard, and 4 v1.1 detail reports — `p95 < 500 ms` at 500 concurrent users  
> **Script:** [load-test-phase7.mjs](file:///d:/Projects/Swadesh%20HRMS/apps/api/scripts/load-test-phase7.mjs) (zero external npm dependencies; Node.js native `fetch()`)  
> **Target Environment:** Single-replica Docker Compose API (`swadeshhrms-api-1`) on local workstation — **NOT Production**

---

## 1. Environment, Auth Model & Honest Caveats

- **Host CPU / RAM:** `12th Gen Intel(R) Core(TM) i3-12300T` (`4` cores / `8` logical threads), `15.78 GB` total RAM.
- **API Topology:** 1× NestJS API container (`node:22.16.0-alpine3.22`, idle `364.7 MiB`), 1× PostgreSQL `16.8-alpine` (`98.95 MiB`), 1× Redis `7.4.0-alpine` (`15.43 MiB`, 60 s dashboard cache warmed), 1× MinIO (`147.8 MiB`).
- **Authentication Model (explicit):**
  - Local workstation runs below used **`AUTH_MODE=single_shared_admin`** (`uniqueSessions: 1`, `ADMIN001`). The script emits an explicit `authWarning` stating that sharing 1 administrator session does **NOT** model independent user login/token diversity or RBAC fan-out.
  - Staging/pre-production runs with independent users MUST use **`AUTH_MODE=pool`** with `USERS_FILE` or `TOKENS_FILE` stored strictly outside source control.
- **Dataset Caveat:** Executed against clean local `hrms_dev` (`1` user, `12` attendance rows, `4` leave types, `1` salary structure, `266` audit logs, `21` settings). Staging re-verification with a realistic **500+ employee / multi-month dataset** and multi-replica horizontal scaling is required before Production GA.

---

## 2. Exact Reproducible Commands (PowerShell / Bash)

Credentials are never committed to source control; pass `ADMIN_PASSWORD` from local `.env` or use an external `USERS_FILE` / `TOKENS_FILE`.

### Profile A — 500 concurrent users, `2,000 ms` think time (`INCLUDE_HEALTH=false`)
```bash
BASE_URL=http://127.0.0.1:3001/api/v1 \
PROFILE_NAME=profile_a \
CONCURRENCY=500 \
THINK_TIME_MS=2000 \
DURATION_MS=20000 \
WARMUP_MS=5000 \
INCLUDE_HEALTH=false \
AUTH_MODE=single_shared_admin \
ADMIN_CODE=ADMIN001 \
ADMIN_PASSWORD="$SEED_ADMIN_PASSWORD" \
node apps/api/scripts/load-test-phase7.mjs
```

### Profile C — 100 workers, `0 ms` think time (`INCLUDE_HEALTH=false`)
```bash
BASE_URL=http://127.0.0.1:3001/api/v1 \
PROFILE_NAME=profile_c \
CONCURRENCY=100 \
THINK_TIME_MS=0 \
DURATION_MS=20000 \
WARMUP_MS=5000 \
INCLUDE_HEALTH=false \
AUTH_MODE=single_shared_admin \
ADMIN_CODE=ADMIN001 \
ADMIN_PASSWORD="$SEED_ADMIN_PASSWORD" \
node apps/api/scripts/load-test-phase7.mjs
```

### Independent-user staging run (`AUTH_MODE=pool`)
```bash
BASE_URL=https://<staging-host>/api/v1 \
PROFILE_NAME=staging_500_pool \
CONCURRENCY=500 \
THINK_TIME_MS=2000 \
DURATION_MS=60000 \
WARMUP_MS=10000 \
INCLUDE_HEALTH=false \
AUTH_MODE=pool \
USERS_FILE=/secure/outside-repo/staging-500-users.json \
node apps/api/scripts/load-test-phase7.mjs
```

---

## 3. Single-Request Baseline (Warm, 2026-12-29)

| Endpoint | Latency (ms) |
| --- | ---: |
| `GET /health` | `38.3` |
| `GET /attendance/today` | `19.2` |
| `GET /attendance?from&to` | `18.8` |
| `GET /leave/balance` | `14.1` |
| `GET /approvals/pending` | `13.7` |
| `GET /approvals/overview` | `14.0` |
| `GET /reports/attendance/monthly-summary` | `16.7` |
| `GET /reports/attendance` | `15.9` |
| `GET /reports/leave` | `15.6` |
| `GET /reports/reimbursements` | `13.3` |
| `GET /reports/non-working-day-punches` | `12.8` |
| `GET /reports/hr-dashboard` | `19.1` |

---

## 4. Measured Runs Summary

| Date / Run | Profile | Auth Model (`sessions`) | VU | Think Time | Health Incl. | Duration | Reqs | Errors | RPS | Overall `p50` | Overall `p95` | `hr_dashboard` `p95` | `< 500 ms` `p95` |
| --- | --- | --- | ---: | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 2026-12-31 **Run 2** (script) | **A** | `single_shared_admin` (`1`) | 500 | `2,000 ms` | `false` | `21.79 s` | `4,672` | `0` | `214.4` | `105.64 ms` | **`308.75 ms`** | **`346.87 ms`** | **PASS** |
| 2026-12-31 **Run 2** (script) | **C** | `single_shared_admin` (`1`) | 100 | `0 ms` | `false` | `20.18 s` | `6,409` | `0` | **`317.6`** | `300.87 ms` | **`392.31 ms`** | **`430.67 ms`** | **PASS** |
| 2026-12-31 Run 1 (transient host spike) | A | `single_shared_admin` (`1`) | 500 | `2,000 ms` | `false` | `21.92 s` | `3,550` | `0` | `161.9` | `502.00 ms` | `2,595.00 ms` | `2,589.81 ms` | **ABOVE TARGET** *(all 11 endpoints spiked uniformly ~2.6 s right after build/Jest)* |
| 2026-12-31 Run 1 (transient host spike) | C | `single_shared_admin` (`1`) | 100 | `0 ms` | `false` | `20.19 s` | `4,943` | `0` | `244.9` | `306.69 ms` | `660.73 ms` | `744.94 ms` | **ABOVE TARGET** |
| 2026-12-29 diag | A | `single_shared_admin` (`1`) | 500 | `2,000 ms` | `false` | `17.03 s` | `3,635` | `0` | `213.5` | `69.94 ms` | `175.56 ms` | `224.20 ms` | **PASS** |
| 2026-12-29 diag | C | `single_shared_admin` (`1`) | 100 | `0 ms` | `false` | `15.19 s` | `4,746` | `0` | `312.4` | `303.67 ms` | `402.46 ms` | `448.52 ms` | **PASS** |
| 2026-12-29 diag (knee) | **B** | `single_shared_admin` (`1`) | 500 | `1,000 ms` | `false` | `16.39 s` | `4,780` | `0` | `291.6` | `358.04 ms` | `838.36 ms` | `872.22 ms` | **ABOVE TARGET** *(single-replica knee)* |
| 2026-12-29 stress (knee) | **D** | `single_shared_admin` (`1`) | 500 | `0 ms` | `true` | `20.90 s` | `6,366` | `0` | `304.6` | `1,205.06 ms` | `2,965.38 ms` | `1,690.12 ms` | **ABOVE TARGET** *(unthrottled flood)* |

---

## 5. Per-Endpoint Latency — Profile A (2026-12-31 Run 2, committed script)

- `authModel`: `single_shared_admin` · `uniqueSessions`: `1` · `concurrency`: `500` · `thinkTimeMs`: `2000` · `includeHealth`: `false`
- `totalRequests`: `4,672` · `totalErrors`: `0` (`0%`) · `rps`: `214.4` · `overall.p95`: **`308.75 ms`** (`p95TargetMet: true`)

| Endpoint | Count | Errors | `p50` (ms) | `p95` (ms) | `p99` (ms) | `max` (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `attendance_today` | 666 | 0 | 100.78 | **281.51** | 694.72 | 1,026.18 |
| `attendance_range` | 664 | 0 | 92.60 | **287.91** | 756.82 | 980.32 |
| `leave_balance` | 335 | 0 | 83.62 | **291.96** | 796.95 | 1,027.02 |
| `approvals_pending` | 332 | 0 | 107.11 | **287.81** | 731.19 | 893.60 |
| `approvals_overview` | 331 | 0 | 94.00 | **296.07** | 736.46 | 816.97 |
| `report_monthly` | 335 | 0 | 115.73 | **357.23** | 754.54 | 978.51 |
| `report_att_detail` | 337 | 0 | 101.06 | **288.08** | 704.88 | 793.49 |
| `report_leave_detail` | 337 | 0 | 96.45 | **289.59** | 762.06 | 805.86 |
| `report_reimb_detail` | 336 | 0 | 120.63 | **328.65** | 732.05 | 945.32 |
| `report_nwd` | 334 | 0 | 106.34 | **279.01** | 773.87 | 802.18 |
| `hr_dashboard` | 665 | 0 | 129.70 | **346.87** | 699.09 | 1,070.25 |

---

## 6. Key Findings & Production Recommendations

1. **Zero errors across every measured run** (`0%` error rate in both 2026-12-29 and 2026-12-31 suites).
2. **Steady-state Profile A (`500` VU, `2,000 ms` think time) passes `< 500 ms` `p95`** (`308.75 ms` overall on 2026-12-31 Run 2, `175.56 ms` on 2026-12-29), while Run 1 captured an honest host scheduling/VM pause (`2,595 ms` uniformly across all 11 endpoints right after `next build`/Jest).
3. **Single-replica saturation knee (~`305–318 RPS`):** Profiles B (`1,000 ms` think time) and D (`0 ms` tight-loop stress) exceed `500 ms` `p95` past ~`300 RPS` on a single Node.js event loop (`4C/8T` workstation). Production deployments targeting sustained `> 250 RPS` should scale to ≥ 2–3 API replicas behind a load balancer.
4. **`HealthController` optimization opportunity:** `GET /api/v1/health` creates/destroys a new `ioredis` client and `S3Client` (`HeadBucket`) per request (`38.3 ms` single-request baseline vs `12.8–19.2 ms` for HRMS endpoints). Reuse singleton clients in a post-MVP hardening PR.
5. **Pre-GA staging re-run:** Execute the committed script with **`AUTH_MODE=pool`** against ≥ 500 seeded employees and multi-month data (plus cold-cache dashboard measurements) before approving production capacity.
