/**
 * Reproducible 500-concurrent-user read/dashboard/report load test (zero external npm deps).
 * Uses Node 22 built-in fetch(). Run ONLY against local/staging — never Production.
 *
 * Usage:
 *   BASE_URL=http://127.0.0.1:3001/api/v1 ADMIN_CODE=ADMIN001 ADMIN_PASSWORD=... node apps/api/scripts/load-test-phase7.mjs
 */

const BASE_URL = (process.env.BASE_URL || 'http://127.0.0.1:3001/api/v1').replace(/\/$/, '');
const CONCURRENCY = Number(process.env.CONCURRENCY || 500);
const DURATION_MS = Number(process.env.DURATION_MS || 20_000);
const WARMUP_MS = Number(process.env.WARMUP_MS || 5_000);
const ADMIN_CODE = process.env.ADMIN_CODE || 'ADMIN001';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_PASSWORD) {
  console.error('Set ADMIN_PASSWORD env var before running load test.');
  process.exit(1);
}

function pct(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Number(sorted[idx].toFixed(2));
}

async function login() {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      employee_code: ADMIN_CODE,
      password: ADMIN_PASSWORD,
      client: 'mobile',
    }),
  });
  if (!res.ok) {
    throw new Error(`Login failed: ${res.status} ${await res.text()}`);
  }
  const body = await res.json();
  return body.accessToken;
}

const today = new Date().toISOString().slice(0, 10);
const month = today.slice(0, 7);
const from = `${month}-01`;

const ENDPOINTS = [
  { name: 'health', path: '/health', weight: 2 },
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
  const token = await login();
  const headers = { Authorization: `Bearer ${token}` };

  // Warm-up phase (also warms 60s dashboard Redis cache)
  const warmupEnd = Date.now() + WARMUP_MS;
  await Promise.all(
    Array.from({ length: Math.min(50, CONCURRENCY) }, async () => {
      while (Date.now() < warmupEnd) {
        const ep = WEIGHTED[Math.floor(Math.random() * WEIGHTED.length)];
        await fetch(`${BASE_URL}${ep.path}`, { headers }).catch(() => {});
      }
    }),
  );

  // Measure steady-state with CONCURRENCY simultaneous virtual users
  const latenciesByName = new Map();
  const errorsByName = new Map();
  let totalRequests = 0;
  let totalErrors = 0;

  const startedAt = Date.now();
  const stopAt = startedAt + DURATION_MS;

  await Promise.all(
    Array.from({ length: CONCURRENCY }, async (_, workerIdx) => {
      let cursor = workerIdx % WEIGHTED.length;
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

  const summary = {
    baseUrl: BASE_URL,
    concurrency: CONCURRENCY,
    durationSec: Number(elapsedSec.toFixed(2)),
    totalRequests,
    totalErrors,
    errorRatePct: Number(((totalErrors / Math.max(1, totalRequests)) * 100).toFixed(2)),
    rps: Number((totalRequests / elapsedSec).toFixed(1)),
    overall: {
      p50: pct(all, 50),
      p95: pct(all, 95),
      p99: pct(all, 99),
      max: pct(all, 100),
    },
    perEndpoint,
  };

  console.log(JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
