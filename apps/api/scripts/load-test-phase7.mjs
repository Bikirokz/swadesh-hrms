/**
 * Reproducible read/dashboard/report load test (zero external npm deps).
 * Uses Node.js built-in fetch(). Run ONLY against local/staging — never Production.
 *
 * Authentication model (explicit — NEVER silently misrepresents 1 admin session as 500 users):
 *   - AUTH_MODE=pool (recommended for independent-user realism):
 *       Provide USERS_FILE (JSON array: [{ "employee_code": "...", "password": "..." }])
 *       OR TOKENS_FILE (JSON array: ["<jwt>", ...]) strictly OUTSIDE source control.
 *   - AUTH_MODE=single_shared_admin (explicit fallback when only one admin account exists):
 *       Provide ADMIN_PASSWORD (and optional ADMIN_CODE, default ADMIN001).
 *       Output explicitly sets authModel="single_shared_admin", uniqueSessions=1, and authWarning.
 *
 * Profile A (reported realistic 500 concurrent users, 2,000 ms think time):
 *   BASE_URL=http://127.0.0.1:3001/api/v1 PROFILE_NAME=profile_a CONCURRENCY=500 THINK_TIME_MS=2000 \
 *     DURATION_MS=20000 WARMUP_MS=5000 INCLUDE_HEALTH=false AUTH_MODE=single_shared_admin \
 *     ADMIN_CODE=ADMIN001 ADMIN_PASSWORD=... node apps/api/scripts/load-test-phase7.mjs
 */

import { readFileSync } from 'node:fs';

const BASE_URL = (process.env.BASE_URL || 'http://127.0.0.1:3001/api/v1').replace(/\/$/, '');
const PROFILE_NAME = process.env.PROFILE_NAME || 'custom';
const CONCURRENCY = Number(process.env.CONCURRENCY || 500);
const THINK_TIME_MS = Number(process.env.THINK_TIME_MS ?? 2000);
const DURATION_MS = Number(process.env.DURATION_MS || 20_000);
const WARMUP_MS = Number(process.env.WARMUP_MS || 5_000);
const INCLUDE_HEALTH = String(process.env.INCLUDE_HEALTH || 'false').toLowerCase() === 'true';
const AUTH_MODE = (process.env.AUTH_MODE || 'single_shared_admin').trim();
const ADMIN_CODE = process.env.ADMIN_CODE || 'ADMIN001';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const USERS_FILE = process.env.USERS_FILE;
const TOKENS_FILE = process.env.TOKENS_FILE;

if (!Number.isFinite(CONCURRENCY) || CONCURRENCY < 1) {
  console.error('CONCURRENCY must be a positive integer.');
  process.exit(1);
}
if (!Number.isFinite(THINK_TIME_MS) || THINK_TIME_MS < 0) {
  console.error('THINK_TIME_MS must be a non-negative number.');
  process.exit(1);
}

function pct(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Number(sorted[idx].toFixed(2));
}

async function login(employeeCode, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      employee_code: employeeCode,
      password,
      client: 'mobile',
    }),
  });
  if (!res.ok) {
    throw new Error(`Login failed for ${employeeCode}: ${res.status} ${await res.text()}`);
  }
  const body = await res.json();
  return body.accessToken;
}

async function acquireTokens() {
  if (AUTH_MODE === 'pool') {
    if (TOKENS_FILE) {
      const tokens = JSON.parse(readFileSync(TOKENS_FILE, 'utf8'));
      if (!Array.isArray(tokens) || tokens.length === 0 || !tokens.every((t) => typeof t === 'string' && t.length > 0)) {
        throw new Error('TOKENS_FILE must contain a non-empty JSON array of bearer token strings.');
      }
      return {
        tokens,
        authModel: tokens.length >= CONCURRENCY ? 'multi_user_pool' : 'multi_user_pool_reused',
        authWarning:
          tokens.length < CONCURRENCY
            ? `${tokens.length} unique token(s) shared round-robin across ${CONCURRENCY} virtual users.`
            : null,
      };
    }
    if (USERS_FILE) {
      const users = JSON.parse(readFileSync(USERS_FILE, 'utf8'));
      if (!Array.isArray(users) || users.length === 0) {
        throw new Error('USERS_FILE must contain a non-empty JSON array of { employee_code, password } objects.');
      }
      const tokens = [];
      for (const u of users) {
        if (!u?.employee_code || !u?.password) {
          throw new Error('Each USERS_FILE entry must have employee_code and password.');
        }
        tokens.push(await login(u.employee_code, u.password));
      }
      return {
        tokens,
        authModel: tokens.length >= CONCURRENCY ? 'multi_user_pool' : 'multi_user_pool_reused',
        authWarning:
          tokens.length < CONCURRENCY
            ? `${tokens.length} unique authenticated session(s) shared round-robin across ${CONCURRENCY} virtual users.`
            : null,
      };
    }
    throw new Error('AUTH_MODE=pool requires TOKENS_FILE or USERS_FILE pointing outside source control.');
  }

  if (AUTH_MODE === 'single_shared_admin') {
    if (!ADMIN_PASSWORD) {
      throw new Error('AUTH_MODE=single_shared_admin requires ADMIN_PASSWORD env var.');
    }
    const token = await login(ADMIN_CODE, ADMIN_PASSWORD);
    return {
      tokens: [token],
      authModel: 'single_shared_admin',
      authWarning:
        CONCURRENCY > 1
          ? `All ${CONCURRENCY} virtual users share 1 administrator session (${ADMIN_CODE}); this does NOT model independent user login/token diversity or RBAC fan-out.`
          : null,
    };
  }

  throw new Error(`Unsupported AUTH_MODE: ${AUTH_MODE} (use 'pool' or 'single_shared_admin').`);
}

const today = new Date().toISOString().slice(0, 10);
const month = today.slice(0, 7);
const from = `${month}-01`;

const ENDPOINTS = [
  ...(INCLUDE_HEALTH ? [{ name: 'health', path: '/health', weight: 2 }] : []),
  { name: 'attendance_today', path: '/attendance/today', weight: 2 },
  { name: 'attendance_range', path: `/attendance?from=${from}&to=${today}`, weight: 2 },
  { name: 'leave_balance', path: '/leave/balance', weight: 1 },
  { name: 'approvals_pending', path: '/approvals/pending', weight: 1 },
  { name: 'approvals_overview', path: '/approvals/overview', weight: 1 },
  { name: 'report_monthly', path: `/reports/attendance/monthly-summary?month=${month}`, weight: 1 },
  { name: 'report_att_detail', path: `/reports/attendance?from=${from}&to=${today}`, weight: 1 },
  { name: 'report_leave_detail', path: `/reports/leave?from=${from}&to=${today}`, weight: 1 },
  { name: 'report_reimb_detail', path: `/reports/reimbursements?from=${from}&to=${today}`, weight: 1 },
  { name: 'report_nwd', path: `/reports/non-working-day-punches?from=${from}&to=${today}`, weight: 1 },
  { name: 'hr_dashboard', path: `/reports/hr-dashboard?from=${from}&to=${today}`, weight: 2 },
];

const WEIGHTED = ENDPOINTS.flatMap((e) => Array.from({ length: e.weight }, () => e));

async function main() {
  const { tokens, authModel, authWarning } = await acquireTokens();
  const headerPool = tokens.map((token) => ({ Authorization: `Bearer ${token}` }));

  // Warm-up phase (also warms 60s dashboard Redis cache)
  const warmupEnd = Date.now() + WARMUP_MS;
  await Promise.all(
    Array.from({ length: Math.min(50, CONCURRENCY) }, async (_, i) => {
      const headers = headerPool[i % headerPool.length];
      while (Date.now() < warmupEnd) {
        const ep = WEIGHTED[Math.floor(Math.random() * WEIGHTED.length)];
        await fetch(`${BASE_URL}${ep.path}`, { headers }).catch(() => {});
      }
    }),
  );

  // Measure steady-state with CONCURRENCY simultaneous virtual users and configured think time
  const latenciesByName = new Map();
  const errorsByName = new Map();
  let totalRequests = 0;
  let totalErrors = 0;

  const startedAt = Date.now();
  const stopAt = startedAt + DURATION_MS;

  await Promise.all(
    Array.from({ length: CONCURRENCY }, async (_, workerIdx) => {
      const headers = headerPool[workerIdx % headerPool.length];
      let cursor = workerIdx % WEIGHTED.length;
      if (THINK_TIME_MS > 0) {
        // Stagger initial dispatch across the think window to avoid artificial synchronized burst.
        await new Promise((r) => setTimeout(r, (workerIdx * 17) % THINK_TIME_MS));
      }
      while (Date.now() < stopAt) {
        const ep = WEIGHTED[cursor % WEIGHTED.length];
        cursor++;
        const t0 = performance.now();
        try {
          const res = await fetch(`${BASE_URL}${ep.path}`, { headers });
          await res.arrayBuffer();
          const dt = performance.now() - t0;
          totalRequests++;
          if (!res.ok) {
            totalErrors++;
            errorsByName.set(ep.name, (errorsByName.get(ep.name) || 0) + 1);
          } else {
            const arr = latenciesByName.get(ep.name) || [];
            arr.push(dt);
            latenciesByName.set(ep.name, arr);
          }
        } catch {
          totalRequests++;
          totalErrors++;
          errorsByName.set(ep.name, (errorsByName.get(ep.name) || 0) + 1);
        }
        if (THINK_TIME_MS > 0 && Date.now() < stopAt) {
          await new Promise((r) => setTimeout(r, THINK_TIME_MS));
        }
      }
    }),
  );

  const elapsedSec = (Date.now() - startedAt) / 1000;
  const all = [];
  const perEndpoint = {};
  for (const ep of ENDPOINTS) {
    const arr = (latenciesByName.get(ep.name) || []).sort((a, b) => a - b);
    all.push(...arr);
    perEndpoint[ep.name] = {
      count: arr.length,
      errors: errorsByName.get(ep.name) || 0,
      p50: pct(arr, 50),
      p95: pct(arr, 95),
      p99: pct(arr, 99),
      max: pct(arr, 100),
    };
  }
  all.sort((a, b) => a - b);

  const overallP95 = pct(all, 95);
  const summary = {
    profile: PROFILE_NAME,
    baseUrl: BASE_URL,
    authModel,
    uniqueSessions: tokens.length,
    authWarning,
    concurrency: CONCURRENCY,
    thinkTimeMs: THINK_TIME_MS,
    includeHealth: INCLUDE_HEALTH,
    warmupMs: WARMUP_MS,
    durationSec: Number(elapsedSec.toFixed(2)),
    totalRequests,
    totalErrors,
    errorRatePct: Number(((totalErrors / Math.max(1, totalRequests)) * 100).toFixed(2)),
    rps: Number((totalRequests / elapsedSec).toFixed(1)),
    overall: {
      p50: pct(all, 50),
      p95: overallP95,
      p99: pct(all, 99),
      max: pct(all, 100),
    },
    p95TargetMs: 500,
    p95TargetMet: totalErrors === 0 && overallP95 < 500,
    perEndpoint,
  };

  console.log(JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
