import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  AccrualFrequency,
  AttendanceStatus,
  Role,
} from '@prisma/client';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '../../src/app.module.js';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter.js';
import { AppLoggerService } from '../../src/common/logging/app-logger.service.js';
import { correlationIdMiddleware } from '../../src/common/middleware/correlation-id.middleware.js';
import { PrismaService } from '../../src/common/prisma/prisma.service.js';
import { RedisService } from '../../src/common/redis/redis.service.js';
import { validateSeedPassword } from '../../prisma/seed.js';
import { toDateOnlyUtc } from '../../src/attendance/geofence.util.js';

describe('Phase 3 Approval Engine, Leave, Corrections, Holidays & Reports E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let redis: RedisService;

  let adminToken = '';
  let hrToken = '';
  let mgr1Token = '';
  let mgr2Token = '';
  let emp1Token = '';
  let emp2Token = '';

  let adminId = '';
  let hrUser: { id: string; code: string };
  let mgr1: { id: string; code: string };
  let mgr2: { id: string; code: string };
  let emp1: { id: string; code: string };
  let emp2: { id: string; code: string };
  let deptId = '';
  let locId = '';
  let leaveTypeId = '';
  let formulaLeaveTypeId = '';
  let holiday2027Id = '';
  const createdCodes: string[] = [];

  async function clearRateLimits() {
    const keys = await redis.client.keys('rl:*');
    if (keys.length > 0) await redis.client.del(...keys);
  }

  function login(code: string, password: string) {
    return request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ employee_code: code, password, client: 'mobile' });
  }

  async function createAndActivateUser(opts: {
    code: string;
    name: string;
    role: Role;
    managerId?: string | null;
    joining?: string;
  }) {
    createdCodes.push(opts.code);
    const res = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        employee_code: opts.code,
        name: opts.name,
        email: `${opts.code.toLowerCase()}@example.test`,
        role: opts.role,
        department_id: deptId,
        primary_location_id: locId,
        manager_id: opts.managerId ?? null,
        date_of_joining: opts.joining ?? '2025-01-01',
      })
      .expect(201);
    const tempPass = res.body.temporaryPassword as string;
    const finalLogin = await login(opts.code, tempPass).expect(200);
    return {
      id: res.body.user.id as string,
      code: opts.code,
      token: finalLogin.body.accessToken as string,
    };
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication({ logger: new AppLoggerService() });
    app.setGlobalPrefix('api/v1');
    app.use(correlationIdMiddleware);
    app.use(cookieParser());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    prisma = app.get(PrismaService);
    redis = app.get(RedisService);
    await clearRateLimits();

    const adminSeedPass = validateSeedPassword(process.env.SEED_ADMIN_PASSWORD);
    const adminLogin = await login('ADMIN001', adminSeedPass).expect(200);
    adminToken = adminLogin.body.accessToken;
    adminId = adminLogin.body.user.id;

    const dept = await prisma.department.findFirstOrThrow({
      where: { deletedAt: null },
    });
    const loc = await prisma.location.findFirstOrThrow({
      where: { deletedAt: null, isActive: true },
    });
    deptId = dept.id;
    locId = loc.id;

    const suf = Date.now().toString().slice(-5);
    const hr = await createAndActivateUser({
      code: `P3HR${suf}`,
      name: 'Phase3 HR',
      role: Role.HR,
    });
    hrUser = { id: hr.id, code: hr.code };
    hrToken = hr.token;

    const m1 = await createAndActivateUser({
      code: `P3M1${suf}`,
      name: 'Manager One',
      role: Role.MANAGER,
    });
    mgr1 = { id: m1.id, code: m1.code };
    mgr1Token = m1.token;

    const m2 = await createAndActivateUser({
      code: `P3M2${suf}`,
      name: 'Manager Two',
      role: Role.MANAGER,
    });
    mgr2 = { id: m2.id, code: m2.code };
    mgr2Token = m2.token;

    const e1 = await createAndActivateUser({
      code: `P3E1${suf}`,
      name: '=Emp One',
      role: Role.EMPLOYEE,
      managerId: mgr1.id,
    });
    emp1 = { id: e1.id, code: e1.code };
    emp1Token = e1.token;

    const e2 = await createAndActivateUser({
      code: `P3E2${suf}`,
      name: 'Emp Two',
      role: Role.EMPLOYEE,
      managerId: mgr2.id,
    });
    emp2 = { id: e2.id, code: e2.code };
    emp2Token = e2.token;

    // Create holiday on 2027-01-01 (New Year)
    const hol = await request(app.getHttpServer())
      .post('/api/v1/holidays')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ date: '2027-01-01', name: `New Year P3 ${suf}` });
    if (hol.status === 201) {
      holiday2027Id = hol.body.id;
    } else {
      const existing = await prisma.holiday.findFirstOrThrow({
        where: { date: toDateOnlyUtc('2027-01-01'), locationId: null, deletedAt: null },
      });
      holiday2027Id = existing.id;
    }

    // Create leave type CL_P3 and formula-test type
    const lt = await request(app.getHttpServer())
      .post('/api/v1/leave-types')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        code: `CL${suf}`,
        name: 'Casual Leave P3',
        annual_quota: 12,
        accrual_frequency: AccrualFrequency.ANNUAL,
        is_paid: true,
        is_quota_limited: true,
        carry_forward_max: 5,
        allow_half_day: true,
      })
      .expect(201);
    leaveTypeId = lt.body.id;

    const lt2 = await request(app.getHttpServer())
      .post('/api/v1/leave-types')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        code: `SL${suf}`,
        name: 'Race Test Leave',
        annual_quota: 2,
        accrual_frequency: AccrualFrequency.ANNUAL,
        is_paid: true,
        is_quota_limited: true,
        carry_forward_max: 0,
        allow_half_day: false,
      })
      .expect(201);
    formulaLeaveTypeId = lt2.body.id;

    // Seed balances for emp1 (2026 & 2027) and emp2 (2026) and hrUser (2026)
    await request(app.getHttpServer())
      .post('/api/v1/leave-balances/adjust')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        user_id: emp1.id,
        leave_type_id: leaveTypeId,
        year: 2026,
        delta: 10,
        reason: 'E2E opening 2026',
      })
      .expect(200);
    await request(app.getHttpServer())
      .post('/api/v1/leave-balances/adjust')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        user_id: emp1.id,
        leave_type_id: leaveTypeId,
        year: 2027,
        delta: 6,
        reason: 'E2E opening 2027',
      })
      .expect(200);
    await request(app.getHttpServer())
      .post('/api/v1/leave-balances/adjust')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        user_id: emp2.id,
        leave_type_id: leaveTypeId,
        year: 2026,
        delta: 5,
        reason: 'E2E opening emp2',
      })
      .expect(200);
    await request(app.getHttpServer())
      .post('/api/v1/leave-balances/adjust')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        user_id: hrUser.id,
        leave_type_id: leaveTypeId,
        year: 2026,
        delta: 5,
        reason: 'E2E opening HR',
      })
      .expect(200);
    // Exactly 1 day balance for concurrency test
    await request(app.getHttpServer())
      .post('/api/v1/leave-balances/adjust')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        user_id: emp1.id,
        leave_type_id: formulaLeaveTypeId,
        year: 2026,
        delta: 1,
        reason: 'Concurrency test exact 1 day',
      })
      .expect(200);
  }, 60_000);

  afterAll(async () => {
    const users = await prisma.user.findMany({
      where: { employeeCode: { in: createdCodes } },
      select: { id: true },
    });
    const uids = users.map((u) => u.id);
    if (uids.length > 0) {
      const apprIds = (
        await prisma.approval.findMany({
          where: { requesterId: { in: uids } },
          select: { id: true },
        })
      ).map((a) => a.id);
      await prisma.auditLog.deleteMany({
        where: {
          OR: [{ actorId: { in: uids } }, { entityId: { in: apprIds } }],
        },
      });
      await prisma.notification.deleteMany({ where: { userId: { in: uids } } });
      await prisma.approvalStep.deleteMany({
        where: { approvalId: { in: apprIds } },
      });
      await prisma.approval.deleteMany({ where: { id: { in: apprIds } } });
      const reqIds = (
        await prisma.leaveRequest.findMany({
          where: { userId: { in: uids } },
          select: { id: true },
        })
      ).map((r) => r.id);
      await prisma.leaveRequestAllocation.deleteMany({
        where: { requestId: { in: reqIds } },
      });
      await prisma.leaveRequest.deleteMany({ where: { userId: { in: uids } } });
      await prisma.leaveBalance.deleteMany({ where: { userId: { in: uids } } });
      await prisma.attendanceCorrection.deleteMany({
        where: { userId: { in: uids } },
      });
      await prisma.attendance.deleteMany({ where: { userId: { in: uids } } });
      await prisma.refreshToken.deleteMany({ where: { userId: { in: uids } } });
      await prisma.user.deleteMany({ where: { id: { in: uids } } });
    }
    await prisma.leaveType.deleteMany({
      where: { id: { in: [leaveTypeId, formulaLeaveTypeId].filter(Boolean) } },
    });
    if (holiday2027Id) {
      await prisma.holiday
        .deleteMany({ where: { id: holiday2027Id, name: { contains: 'New Year P3' } } })
        .catch(() => undefined);
    }
    await app.close();
  }, 30_000);

  it('prevents concurrent double-spend on leave balances via SELECT FOR UPDATE', async () => {
    const [r1, r2] = await Promise.all([
      request(app.getHttpServer())
        .post('/api/v1/leave/requests')
        .set('Authorization', `Bearer ${emp1Token}`)
        .send({
          leave_type_id: formulaLeaveTypeId,
          from_date: '2026-12-10',
          to_date: '2026-12-10',
          reason: 'Race request A',
        }),
      request(app.getHttpServer())
        .post('/api/v1/leave/requests')
        .set('Authorization', `Bearer ${emp1Token}`)
        .send({
          leave_type_id: formulaLeaveTypeId,
          from_date: '2026-12-11',
          to_date: '2026-12-11',
          reason: 'Race request B',
        }),
    ]);

    const statuses = [r1.status, r2.status].sort();
    expect(statuses).toEqual([201, 422]);

    const bal = await prisma.leaveBalance.findUniqueOrThrow({
      where: {
        userId_leaveTypeId_year: {
          userId: emp1.id,
          leaveTypeId: formulaLeaveTypeId,
          year: 2026,
        },
      },
    });
    expect(Number(bal.pending)).toBe(1);
    expect(Number(bal.adjusted) - Number(bal.used) - Number(bal.pending)).toBe(0);
  });

  it('runs cross-year 30 Dec - 2 Jan leave lifecycle, enforces RBAC/privacy, marks attendance LEAVE & reconciles utilisation report', async () => {
    const secretReason = 'SECRET_MEDICAL_REASON_DO_NOT_LEAK';
    const created = await request(app.getHttpServer())
      .post('/api/v1/leave/requests')
      .set('Authorization', `Bearer ${emp1Token}`)
      .send({
        leave_type_id: leaveTypeId,
        from_date: '2026-12-30',
        to_date: '2027-01-02',
        reason: secretReason,
      })
      .expect(201);

    expect(created.body.days).toBe(3); // 1 Jan holiday excluded
    expect(created.body.allocations).toEqual([
      { year: 2026, days: 2 },
      { year: 2027, days: 1 },
    ]);
    const approvalId = created.body.approvalId as string;

    // Overlap check rejects overlapping leave
    await request(app.getHttpServer())
      .post('/api/v1/leave/requests')
      .set('Authorization', `Bearer ${emp1Token}`)
      .send({
        leave_type_id: leaveTypeId,
        from_date: '2026-12-31',
        to_date: '2026-12-31',
        reason: 'Overlap test',
      })
      .expect(409);

    // Non-direct manager cannot approve -> 403
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${mgr2Token}`)
      .send({ comment: 'Wrong manager' })
      .expect(403);

    // Self-approval impossible -> 403
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${emp1Token}`)
      .send({})
      .expect(403);

    // Overview returns 403 for Employee & Manager
    await request(app.getHttpServer())
      .get('/api/v1/approvals/overview')
      .set('Authorization', `Bearer ${emp1Token}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/approvals/overview')
      .set('Authorization', `Bearer ${mgr1Token}`)
      .expect(403);

    // Overview returns 200 for HR and NEVER leaks secretReason
    const overviewRes = await request(app.getHttpServer())
      .get('/api/v1/approvals/overview')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(JSON.stringify(overviewRes.body)).not.toContain(secretReason);

    // Manager 1 calendar shows emp1 only and NEVER leaks secretReason
    const calMgr1 = await request(app.getHttpServer())
      .get('/api/v1/leave/calendar?from=2026-12-01&to=2027-01-31')
      .set('Authorization', `Bearer ${mgr1Token}`)
      .expect(200);
    expect(JSON.stringify(calMgr1.body)).not.toContain(secretReason);
    expect(calMgr1.body.items.some((i: { userId: string }) => i.userId === emp1.id)).toBe(true);
    expect(calMgr1.body.items.some((i: { userId: string }) => i.userId === emp2.id)).toBe(false);

    // CSV export neutralises formula (=Emp One -> '=Emp One) and logs REPORT_EXPORTED
    const csvRes = await request(app.getHttpServer())
      .get('/api/v1/leave/calendar?from=2026-12-01&to=2027-01-31&format=csv')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(csvRes.text).toContain("'=Emp One");

    // Step 1: Manager 1 approves -> step 2 activatedAt == step 1 decidedAt
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${mgr1Token}`)
      .send({ comment: 'OK from manager' })
      .expect(200);

    const afterStep1 = await request(app.getHttpServer())
      .get(`/api/v1/approvals/${approvalId}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(afterStep1.body.steps[1].activatedAt).toBe(
      afterStep1.body.steps[0].decidedAt,
    );
    expect(JSON.stringify(afterStep1.body)).not.toContain(secretReason);

    // Admin reassigns step 2 -> activatedAt MUST NOT change, lastActionAt updates, events[] has APPROVAL_REASSIGNED
    const prevActivatedAt = afterStep1.body.steps[1].activatedAt;
    const prevLastActionAt = afterStep1.body.lastActionAt;
    await new Promise((r) => setTimeout(r, 30));
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/reassign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ assignee_id: hrUser.id, reason: 'Handover test' })
      .expect(200);

    const afterReassign = await request(app.getHttpServer())
      .get(`/api/v1/approvals/${approvalId}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(afterReassign.body.steps[1].activatedAt).toBe(prevActivatedAt);
    expect(afterReassign.body.lastActionAt > prevLastActionAt).toBe(true);
    expect(
      afterReassign.body.events.some(
        (e: { action: string }) => e.action === 'APPROVAL_REASSIGNED',
      ),
    ).toBe(true);

    // Step 2: HR approves (and a second concurrent/repeat approve gets 409)
    const [dec1, dec2] = await Promise.all([
      request(app.getHttpServer())
        .post(`/api/v1/approvals/${approvalId}/approve`)
        .set('Authorization', `Bearer ${hrToken}`)
        .send({ comment: 'Final approve' }),
      request(app.getHttpServer())
        .post(`/api/v1/approvals/${approvalId}/approve`)
        .set('Authorization', `Bearer ${hrToken}`)
        .send({ comment: 'Double click' }),
    ]);
    expect([dec1.status, dec2.status].sort()).toEqual([200, 409]);

    // Attendance rows marked LEAVE for working days (30 Dec, 31 Dec, 2 Jan)
    const attRows = await prisma.attendance.findMany({
      where: {
        userId: emp1.id,
        date: {
          in: [
            toDateOnlyUtc('2026-12-30'),
            toDateOnlyUtc('2026-12-31'),
            toDateOnlyUtc('2027-01-02'),
          ],
        },
      },
    });
    expect(attRows.length).toBe(3);
    expect(attRows.every((r) => r.status === AttendanceStatus.LEAVE)).toBe(true);

    // Verify leave/utilisation reconciliation for 2026 and 2027
    const util2026 = await request(app.getHttpServer())
      .get(`/api/v1/reports/leave/utilisation?year=2026&user_id=${emp1.id}&leave_type_id=${leaveTypeId}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(util2026.body.items[0].used).toBe(2);
    expect(util2026.body.items[0].pending).toBe(0);
    expect(util2026.body.items[0].available).toBe(8);
    expect(util2026.body.items[0].utilisationPct).toBe(20);

    const util2027 = await request(app.getHttpServer())
      .get(`/api/v1/reports/leave/utilisation?year=2027&user_id=${emp1.id}&leave_type_id=${leaveTypeId}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(util2027.body.items[0].used).toBe(1);
    expect(util2027.body.items[0].available).toBe(5);
    expect(util2027.body.items[0].utilisationPct).toBe(16.67);
  });

  it('routes HR requester own request to ADMIN (no self-approval)', async () => {
    const reqRes = await request(app.getHttpServer())
      .post('/api/v1/leave/requests')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        leave_type_id: leaveTypeId,
        from_date: '2026-12-23',
        to_date: '2026-12-23',
        reason: 'HR personal day',
      })
      .expect(201);
    const approvalId = reqRes.body.approvalId as string;

    // HR cannot self-approve
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({})
      .expect(403);

    // Admin can approve
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ comment: 'Admin approved HR leave' })
      .expect(200);

    expect(adminId).toBeTruthy();
  });

  it('re-points pending MANAGER step on manager change & flags APPROVER_DEACTIVATED in unassigned queue', async () => {
    const lr = await request(app.getHttpServer())
      .post('/api/v1/leave/requests')
      .set('Authorization', `Bearer ${emp2Token}`)
      .send({
        leave_type_id: leaveTypeId,
        from_date: '2026-12-24',
        to_date: '2026-12-24',
        reason: 'Re-point test',
      })
      .expect(201);
    const approvalId = lr.body.approvalId as string;

    // Change emp2 manager from mgr2 -> mgr1
    await request(app.getHttpServer())
      .patch(`/api/v1/users/${emp2.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ manager_id: mgr1.id })
      .expect(200);

    const pendingM1 = await request(app.getHttpServer())
      .get('/api/v1/approvals/pending')
      .set('Authorization', `Bearer ${mgr1Token}`)
      .expect(200);
    expect(pendingM1.body.items.some((i: { id: string }) => i.id === approvalId)).toBe(true);

    // Deactivate mgr1 -> pending step appears in Admin /approvals/unassigned with APPROVER_DEACTIVATED
    await request(app.getHttpServer())
      .post(`/api/v1/users/${mgr1.id}/deactivate`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ exit_reason: 'Test deactivation' })
      .expect(200);

    const unassigned = await request(app.getHttpServer())
      .get('/api/v1/approvals/unassigned')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const found = unassigned.body.items.find((i: { id: string }) => i.id === approvalId);
    expect(found).toBeDefined();
    expect(found.currentApprover.reason).toBe('APPROVER_DEACTIVATED');
    expect(typeof found.pendingAgeHours).toBe('number');
  });

  it('approves attendance correction updating attendance & reconciles corrections-summary report', async () => {
    // Assign active mgr2 to emp1 so full MANAGER -> HR correction flow runs
    await request(app.getHttpServer())
      .patch(`/api/v1/users/${emp1.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ manager_id: mgr2.id })
      .expect(200);

    const corr = await request(app.getHttpServer())
      .post('/api/v1/attendance/corrections')
      .set('Authorization', `Bearer ${emp1Token}`)
      .send({
        date: '2026-12-18',
        requested_check_in: '2026-12-18T09:00:00+05:30',
        requested_check_out: '2026-12-18T18:00:00+05:30',
        reason: 'Field visit punch missed',
      })
      .expect(201);
    const approvalId = corr.body.approvalId as string;

    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${mgr2Token}`)
      .send({ comment: 'Verified field visit' })
      .expect(200);
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ comment: 'HR approved correction' })
      .expect(200);

    const att = await prisma.attendance.findUniqueOrThrow({
      where: {
        userId_date: { userId: emp1.id, date: toDateOnlyUtc('2026-12-18') },
      },
    });
    expect(att.workedMinutes).toBe(540);
    expect(att.status).toBe(AttendanceStatus.PRESENT);
    expect(att.missedCheckOut).toBe(false);

    const sumRes = await request(app.getHttpServer())
      .get('/api/v1/reports/attendance/corrections-summary?from_month=2026-12&to_month=2026-12')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(sumRes.body.items[0].submitted).toBeGreaterThanOrEqual(1);
    expect(sumRes.body.items[0].approved).toBeGreaterThanOrEqual(1);
  });

  it('prevents cross-user notification IDOR', async () => {
    const emp1Notifs = await request(app.getHttpServer())
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${emp1Token}`)
      .expect(200);
    expect(emp1Notifs.body.items.length).toBeGreaterThan(0);
    const notifId = emp1Notifs.body.items[0].id as string;

    await request(app.getHttpServer())
      .post(`/api/v1/notifications/${notifId}/read`)
      .set('Authorization', `Bearer ${emp2Token}`)
      .expect(404);
  });
});
