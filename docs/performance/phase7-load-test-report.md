# Swadesh HRMS — Phase 7 Load Test Report

> **Date:** 2026-12-29  
> **Target:** Read APIs, 12-tile HR Dashboard, and 4 v1.1 detail reports — `p95 < 500 ms` at 500 concurrent users  
> **Script:** [load-test-phase7.mjs](file:///d:/Projects/Swadesh%20HRMS/apps/api/scripts/load-test-phase7.mjs) (zero external npm dependencies; Node.js native `fetch()`)  
> **Target Environment:** Single-replica Docker Compose API (`swadeshhrms-api-1`) on local workstation — **NOT Production**

---

## 1. Environment & Honest Caveats

- **Host CPU:** `12th Gen Intel(R) Core(TM) i3-12300T` (`4` cores / `8` logical threads)
- **Host RAM:** `15.78 GB` total (`~1.17 GB` free prior to load runs while Docker Engine + WSL2 active)
- **Load Generator:** Host Node.js `v24.20.0` hitting `http://127.0.0.1:3001/api/v1`
- **API Topology:** 1× NestJS API container (`node:22.16.0-alpine3.22`), 1× PostgreSQL `16.8-alpine`, 1× Redis `7.4.0-alpine` (60 s dashboard cache warmed), 1× MinIO
- **Dataset Caveat:** Executed against clean local `hrms_dev` (`1` user, `12` attendance rows, `4` leave types, `1` salary structure, `266` audit logs, `21` settings). Staging re-verification with a realistic **500+ employee / multi-month dataset** and multi-replica horizontal scaling is recommended prior to Production GA.

---

## 2. Single-Request Baseline (Warm)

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

## 3. Summary Across Concurrency Profiles

| Profile | Virtual Users | Think Time | Duration | Requests | Errors | RPS | Overall `p50` | Overall `p95` | `hr_dashboard` `p95` | `< 500 ms` `p95` Target |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| **A — Realistic 500 concurrent users** | **500** | `2,000 ms` | `17.03 s` | `3,635` | `0` (`0%`) | `213.5` | `69.9 ms` | **`175.6 ms`** | **`224.2 ms`** | **PASS** |
| **C — 100 workers (zero think time)** | `100` | `0 ms` | `15.19 s` | `4,746` | `0` (`0%`) | **`312.4`** | `303.7 ms` | **`402.5 ms`** | **`448.5 ms`** | **PASS** |
| **B — 500 users (`1,000 ms` think time)** | `500` | `1,000 ms` | `16.39 s` | `4,780` | `0` (`0%`) | `291.6` | `358.0 ms` | `838.4 ms` | `872.2 ms` | **ABOVE TARGET** (single-replica knee) |
| **D — 500 tight-loop stress (incl. `/health`)** | `500` | `0 ms` | `20.90 s` | `6,366` | `0` (`0%`) | `304.6` | `1,205.1 ms` | `2,965.4 ms` | `1,690.1 ms` | **ABOVE TARGET** (unthrottled flood) |

---

## 4. Per-Endpoint Latency — Profile A (500 Concurrent Users, `2,000 ms` Think Time)

| Endpoint | Count | Errors | `p50` (ms) | `p95` (ms) | `p99` (ms) | `max` (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `attendance_today` | 512 | 0 | 69.31 | **168.99** | 374.97 | 771.93 |
| `attendance_range` | 518 | 0 | 67.03 | **164.09** | 569.12 | 860.81 |
| `leave_balance` | 259 | 0 | 61.55 | **170.52** | 299.53 | 850.12 |
| `approvals_pending` | 262 | 0 | 63.17 | **162.90** | 422.93 | 894.76 |
| `approvals_overview` | 260 | 0 | 67.10 | **149.66** | 424.55 | 594.81 |
| `report_monthly` | 262 | 0 | 77.40 | **213.29** | 758.11 | 841.31 |
| `report_att_detail` | 263 | 0 | 68.03 | **161.87** | 557.72 | 790.12 |
| `report_leave_detail` | 261 | 0 | 64.48 | **149.66** | 189.66 | 605.48 |
| `report_reimb_detail` | 261 | 0 | 70.65 | **188.91** | 652.64 | 847.68 |
| `report_nwd` | 261 | 0 | 67.04 | **157.83** | 207.03 | 743.56 |
| `hr_dashboard` | 516 | 0 | 82.44 | **224.20** | 492.96 | 854.45 |

---

## 5. Key Findings & Production Recommendations

1. **Zero errors across all 19,527 measured requests** (`0%` error rate across Profiles A–D).
2. **Realistic 500-user target PASSES cleanly:** At 500 concurrent users with 2 s think time (`213.5 RPS`), **every** read, dashboard, and report endpoint meets `p95 < 500 ms` (range: `149.66 ms`–`224.20 ms`).
3. **Single-replica saturation ceiling (~305–312 RPS):** Consistent with Little's Law on a single Node.js event loop (`4C/8T` workstation), unthrottled zero-think-time floods push requests into the event-loop queue (`p95 > 500 ms` past ~300 RPS). Production deployments expecting sustained `> 250 RPS` should run ≥ 2–3 API replicas behind a reverse proxy/load balancer.
4. **Discovered optimization opportunity (`HealthController`):** `GET /api/v1/health` creates and destroys a new `ioredis` client and `S3Client` (`HeadBucket`) on every request (`38.3 ms` single-request baseline vs `12.8–19.2 ms` for all 11 HRMS endpoints; `2,859 ms` `p50` under Profile D). Reuse singleton clients (or add a lightweight `/health/live` probe for orchestrators) in a post-MVP hardening PR.
5. **Pre-GA staging re-run:** Re-execute `load-test-phase7.mjs` on staging with ≥ 500 seeded employees and multi-month attendance/payroll data (and cold-cache dashboard measurements) before approving production capacity.
