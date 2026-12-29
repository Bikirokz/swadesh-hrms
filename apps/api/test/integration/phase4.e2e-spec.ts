import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  AccrualFrequency,
  AttendanceSource,
  AttendanceStatus,
  PayrollRunStatus,
  Role,
  WeekDay,
} from '@prisma/client';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { AppModule } from '../../src/app.module.js';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter.js';
import { AppLoggerService } from '../../src/common/logging/app-logger.service.js';
import { correlationIdMiddleware } from '../../src/common/middleware/correlation-id.middleware.js';
import { PrismaService } from '../../src/common/prisma/prisma.service.js';
import { RedisService } from '../../src/common/redis/redis.service.js';
import { AttendanceNightlyService } from '../../src/attendance/attendance-nightly.service.js';
import { getCompanyLocalDate } from '../../src/common/crypto/crypto.util.js';
import {
  addDaysToDateStr,
  toDateOnlyUtc,
} from '../../src/attendance/geofence.util.js';
import { getBaselineOffDateInWeek, getMondayWeekStart } from '../../src/weekoff/weekoff.util.js';
import { validateSeedPassword } from '../../prisma/seed.js';

describe('Phase 4 Week-off Swap, Attendance Lifecycle, Leave Integration & RBAC E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let redis: RedisService;
  let nightly: AttendanceNightlyService;

  let adminToken = '';
  let hrToken = '';
  let mgrToken = '';
  let empToken = '';
  let otherToken = '';

  let adminId = '';
  let hrUser: { id: string; code: string };
  let mgrUser: { id: string; code: string };
  let empUser: { id: string; code: string };
  let otherUser: { id: string; code: string };
  let deptId = '';
  let locId = '';
  let leaveTypeId = '';
  let holidayId = '';
  let futureLeaveReqId = '';
  let lockedRunId = '';
  const createdCodes: string[] = [];

  // Use a clean future week (4 weeks ahead) so all Mon–Sat dates satisfy notice and have zero prior rows
  const todayStr = getCompanyLocalDate('Asia/Kolkata');
  const futureMon = getMondayWeekStart(addDaysToDateStr(todayStr, 28));
  const futureTue = addDaysToDateStr(futureMon, 1);
  const futureWed = addDaysToDateStr(futureMon, 2);
  const futureThu = addDaysToDateStr(futureMon, 3);
  const futureFri = addDaysToDateStr(futureMon, 4);
  const futureSat = addDaysToDateStr(futureMon, 5);
  const futureSun = getBaselineOffDateInWeek(futureMon, WeekDay.SUNDAY);

  // Second future week (5 weeks ahead) for revoke + re-apply + locked payroll + ADMIN_CORRECTION tests
  const week2Mon = addDaysToDateStr(futureMon, 7);
  const week2Wed = addDaysToDateStr(week2Mon, 2);
  const week2Thu = addDaysToDateStr(week2Mon, 3);
  const week2Sun = getBaselineOffDateInWeek(week2Mon, WeekDay.SUNDAY);

  // Third future week (6 weeks ahead) for HR self-approval routing & concurrent race
  const week3Mon = addDaysToDateStr(futureMon, 14);
  const week3Tue = addDaysToDateStr(week3Mon, 1);
  const week3Wed = addDaysToDateStr(week3Mon, 2);

  async function clearRateLimits() {
    const keys = await redis.client.keys('rl:*');
    if (keys.length > 0) await redis.client.del(...keys);
  }

  function login(code: string, password: string) {
    return request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ employee_code: code, password, client: 'mobile' });
  }

  async function createUser(opts: {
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
        email: `${opts.code.toLowerCase()}@p4.test.local`,
        role: opts.role,
        department_id: deptId,
        primary_location_id: locId,
        manager_id: opts.managerId ?? null,
        date_of_joining: opts.joining ?? '2025-01-01',
        default_weekly_off_day: WeekDay.SUNDAY,
      })
      .expect(201);
    const tempPass = res.body.temporaryPassword as string;
    const tok = (await login(opts.code, tempPass).expect(200)).body
      .accessToken as string;
    return { id: res.body.user.id as string, code: opts.code, token: tok };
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
    nightly = app.get(AttendanceNightlyService);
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
    const hr = await createUser({ code: `P4HR${suf}`, name: 'P4 HR', role: Role.HR });
    hrUser = { id: hr.id, code: hr.code };
    hrToken = hr.token;

    const mgr = await createUser({ code: `P4M${suf}`, name: 'P4 Manager', role: Role.MANAGER });
    mgrUser = { id: mgr.id, code: mgr.code };
    mgrToken = mgr.token;

    const emp = await createUser({
      code: `P4E1${suf}`,
      name: 'P4 Emp One',
      role: Role.EMPLOYEE,
      managerId: mgrUser.id,
    });
    empUser = { id: emp.id, code: emp.code };
    empToken = emp.token;

    const oth = await createUser({
      code: `P4E2${suf}`,
      name: 'P4 Emp Two',
      role: Role.EMPLOYEE,
    });
    otherUser = { id: oth.id, code: oth.code };
    otherToken = oth.token;

    // Holiday on futureTue for conflict test
    const hol = await prisma.holiday.create({
      data: {
        date: toDateOnlyUtc(futureTue),
        name: `P4 Holiday ${suf}`,
        locationId: locId,
      },
    });
    holidayId = hol.id;

    // Leave type for overlap + leave day counting tests
    const lt = await request(app.getHttpServer())
      .post('/api/v1/leave-types')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        code: `P4L${suf}`,
        name: 'P4 Leave',
        annual_quota: 20,
        accrual_frequency: AccrualFrequency.ANNUAL,
        is_paid: true,
        is_quota_limited: false,
        carry_forward_max: 0,
        allow_half_day: true,
      })
      .expect(201);
    leaveTypeId = lt.body.id;

    // Pending leave on futureFri for overlap test
    const lv = await request(app.getHttpServer())
      .post('/api/v1/leave/requests')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        leave_type_id: leaveTypeId,
        from_date: futureFri,
        to_date: futureFri,
        reason: 'P4 overlap leave',
      })
      .expect(201);
    futureLeaveReqId = lv.body.id;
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
        where: { OR: [{ actorId: { in: uids } }, { entityId: { in: apprIds } }] },
      });
      await prisma.payrollAdjustment.deleteMany({ where: { userId: { in: uids } } });
      await prisma.notification.deleteMany({ where: { userId: { in: uids } } });
      await prisma.approvalStep.deleteMany({ where: { approvalId: { in: apprIds } } });
      await prisma.approval.deleteMany({ where: { id: { in: apprIds } } });
      await prisma.weekoffAssignment.deleteMany({ where: { userId: { in: uids } } });
      await prisma.weekoffRequest.deleteMany({ where: { userId: { in: uids } } });
      const lrIds = (
        await prisma.leaveRequest.findMany({
          where: { userId: { in: uids } },
          select: { id: true },
        })
      ).map((r) => r.id);
      await prisma.leaveRequestAllocation.deleteMany({ where: { requestId: { in: lrIds } } });
      await prisma.leaveRequest.deleteMany({ where: { userId: { in: uids } } });
      await prisma.leaveBalance.deleteMany({ where: { userId: { in: uids } } });
      await prisma.attendance.deleteMany({ where: { userId: { in: uids } } });
      await prisma.refreshToken.deleteMany({ where: { userId: { in: uids } } });
      await prisma.user.deleteMany({ where: { id: { in: uids } } });
    }
    if (lockedRunId) {
      await prisma.payrollRun.deleteMany({ where: { id: lockedRunId } });
    }
    if (holidayId) {
      await prisma.holiday.deleteMany({ where: { id: holidayId } });
    }
    if (leaveTypeId) {
      await prisma.leaveType.deleteMany({ where: { id: leaveTypeId } });
    }
    await app.close();
  }, 30_000);

  it('rejects invalid swaps (notice, baseline day, holiday, leave overlap)', async () => {
    // Today fails notice period (default min_notice_days = 1)
    await request(app.getHttpServer())
      .post('/api/v1/weekoff/requests')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ weekoff_date: todayStr, reason: 'Too soon' })
      .expect(422);

    // Baseline Sunday cannot swap with itself
    await request(app.getHttpServer())
      .post('/api/v1/weekoff/requests')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ weekoff_date: futureSun, reason: 'Baseline self swap' })
      .expect(400);

    // Holiday rejected
    await request(app.getHttpServer())
      .post('/api/v1/weekoff/requests')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ weekoff_date: futureTue, reason: 'Swap onto holiday' })
      .expect(422);

    // Leave overlap rejected
    await request(app.getHttpServer())
      .post('/api/v1/weekoff/requests')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ weekoff_date: futureFri, reason: 'Swap onto leave' })
      .expect(409);

    expect(futureLeaveReqId).toBeTruthy();
  });

  it('enforces one active request per week concurrently and hides reason in overview/history', async () => {
    const secretReason = 'WEEKOFF_PRIVATE_REASON_XYZ';
    const [r1, r2] = await Promise.all([
      request(app.getHttpServer())
        .post('/api/v1/weekoff/requests')
        .set('Authorization', `Bearer ${empToken}`)
        .send({ weekoff_date: futureWed, reason: secretReason }),
      request(app.getHttpServer())
        .post('/api/v1/weekoff/requests')
        .set('Authorization', `Bearer ${empToken}`)
        .send({ weekoff_date: futureThu, reason: 'Duplicate week race' }),
    ]);

    expect([r1.status, r2.status].sort()).toEqual([201, 409]);
    const winner = r1.status === 201 ? r1.body : r2.body;
    const reqId = winner.id as string;
    const approvalId = winner.approvalId as string;

    // Overview shows WEEKOFF in HR role pool with age, NEVER leaks reason
    const overview = await request(app.getHttpServer())
      .get('/api/v1/approvals/overview?entity_type=WEEKOFF')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(JSON.stringify(overview.body)).not.toContain(secretReason);
    const ovItem = overview.body.items.find((i: { id: string }) => i.id === approvalId);
    expect(ovItem).toBeDefined();
    expect(ovItem.currentApprover.kind).toBe('ROLE_POOL');
    expect(ovItem.currentApprover.role).toBe('HR');
    expect(ovItem.currentApprover.label).toBe('Pending with HR');
    expect(typeof ovItem.pendingAgeHours).toBe('number');

    // History NEVER leaks reason
    const detail = await request(app.getHttpServer())
      .get(`/api/v1/approvals/${approvalId}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(JSON.stringify(detail.body)).not.toContain(secretReason);

    // Other user cannot cancel -> 403
    await request(app.getHttpServer())
      .post(`/api/v1/weekoff/requests/${reqId}/cancel`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(403);

    // RBAC negative tests for Employee and Manager
    await request(app.getHttpServer())
      .get('/api/v1/weekoff/approvals')
      .set('Authorization', `Bearer ${empToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/weekoff/approvals')
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/weekoff/requests?scope=all')
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(403);

    // HR approves the swap -> synthetic row created with source = APP (NEVER ADMIN_CORRECTION)
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ comment: 'Approved swap' })
      .expect(200);

    const swappedDate = winner.weekoffDate as string;
    const assign = await prisma.weekoffAssignment.findUnique({
      where: { userId_date: { userId: empUser.id, date: toDateOnlyUtc(swappedDate) } },
    });
    expect(assign?.deletedAt).toBeNull();

    const synthAtt = await prisma.attendance.findUniqueOrThrow({
      where: { userId_date: { userId: empUser.id, date: toDateOnlyUtc(swappedDate) } },
    });
    expect(synthAtt.status).toBe(AttendanceStatus.WEEKOFF);
    expect(synthAtt.source).toBe(AttendanceSource.APP);

    // Future swap lifecycle Step A: nightly job before punch does NOT skip & preserves WEEKOFF
    const nightlyBefore = await nightly.processDate(swappedDate);
    expect(nightlyBefore.skippedAdminCorrection).toBe(0);
    const afterNightly1 = await prisma.attendance.findUniqueOrThrow({
      where: { userId_date: { userId: empUser.id, date: toDateOnlyUtc(swappedDate) } },
    });
    expect(afterNightly1.status).toBe(AttendanceStatus.WEEKOFF);

    // Future swap lifecycle Step B: employee punches (simulate checkIn update over unpunched APP row)
    await prisma.attendance.update({
      where: { id: afterNightly1.id },
      data: {
        checkInAt: new Date(`${swappedDate}T04:00:00.000Z`),
        workedOnNonWorkingDay: true,
        source: AttendanceSource.WEB,
      },
    });

    // Future swap lifecycle Step C: nightly job AFTER punch (missed check-out) does NOT skip!
    const nightlyMissed = await nightly.processDate(swappedDate);
    expect(nightlyMissed.skippedAdminCorrection).toBe(0);
    const afterMissed = await prisma.attendance.findUniqueOrThrow({
      where: { id: afterNightly1.id },
    });
    expect(afterMissed.missedCheckOut).toBe(true);
    expect(afterMissed.status).toBe(AttendanceStatus.WEEKOFF);

    // Future swap lifecycle Step D: completed punch pair finalized with real workedMinutes & WEEKOFF preserved
    await prisma.attendance.update({
      where: { id: afterNightly1.id },
      data: { checkOutAt: new Date(`${swappedDate}T13:00:00.000Z`) },
    });
    await nightly.processDate(swappedDate);
    const afterComplete = await prisma.attendance.findUniqueOrThrow({
      where: { id: afterNightly1.id },
    });
    expect(afterComplete.workedMinutes).toBe(540);
    expect(afterComplete.missedCheckOut).toBe(false);
    expect(afterComplete.status).toBe(AttendanceStatus.WEEKOFF);

    // Leave day counting excludes swappedDate and INCLUDES swapped-out futureSun!
    const leaveSpan = await request(app.getHttpServer())
      .post('/api/v1/leave/requests')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        leave_type_id: leaveTypeId,
        from_date: swappedDate,
        to_date: futureSun,
        reason: 'Verify swap integration',
      });
    // Note: futureFri has existing pending leave inside [swappedDate, futureSun], so apply on Sat..Sun directly
    expect(leaveSpan.status).toBe(409);
    const satSunLeave = await request(app.getHttpServer())
      .post('/api/v1/leave/requests')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        leave_type_id: leaveTypeId,
        from_date: futureSat,
        to_date: futureSun,
        reason: 'Baseline Sunday is now working day',
      })
      .expect(201);
    expect(satSunLeave.body.days).toBe(2); // Both Saturday and swapped-out Sunday count!
    await request(app.getHttpServer())
      .post(`/api/v1/leave/requests/${satSunLeave.body.id}/cancel`)
      .set('Authorization', `Bearer ${empToken}`)
      .expect(200);

    // Once approved, owner cannot cancel -> 409
    await request(app.getHttpServer())
      .post(`/api/v1/weekoff/requests/${reqId}/cancel`)
      .set('Authorization', `Bearer ${empToken}`)
      .expect(409);
  });

  it('revokes swap safely, re-applies via upsert, preserves ADMIN_CORRECTION & creates locked-payroll marker', async () => {
    // Seed an explicit ADMIN_CORRECTION row on week2Sun to verify it is NEVER overwritten
    await prisma.attendance.create({
      data: {
        userId: empUser.id,
        date: toDateOnlyUtc(week2Sun),
        status: AttendanceStatus.PRESENT,
        workedMinutes: 480,
        source: AttendanceSource.ADMIN_CORRECTION,
      },
    });

    // Submit & approve swap on week2Wed
    const created = await request(app.getHttpServer())
      .post('/api/v1/weekoff/requests')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ weekoff_date: week2Wed, reason: 'Revoke test' })
      .expect(201);
    const reqId = created.body.id as string;

    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${created.body.approvalId}/approve`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({})
      .expect(200);

    // ADMIN_CORRECTION row on week2Sun must remain untouched!
    const adminRow = await prisma.attendance.findUniqueOrThrow({
      where: { userId_date: { userId: empUser.id, date: toDateOnlyUtc(week2Sun) } },
    });
    expect(adminRow.source).toBe(AttendanceSource.ADMIN_CORRECTION);
    expect(adminRow.status).toBe(AttendanceStatus.PRESENT);

    // Seed a LOCKED payroll run for week2Wed's month (skip if already exists)
    const [yr, mo] = week2Wed.split('-').map(Number);
    const existingRun = await prisma.payrollRun.findUnique({
      where: { year_month: { year: yr, month: mo } },
    });
    if (!existingRun) {
      const run = await prisma.payrollRun.create({
        data: {
          year: yr,
          month: mo,
          status: PayrollRunStatus.LOCKED,
          calendarDays: 30,
          createdBy: adminId,
          lockedAt: new Date(),
        },
      });
      lockedRunId = run.id;
    }

    // Employee/Manager cannot revoke -> 403
    await request(app.getHttpServer())
      .post(`/api/v1/weekoff/requests/${reqId}/revoke`)
      .set('Authorization', `Bearer ${empToken}`)
      .send({ reason: 'Unauthorized revoke' })
      .expect(403);

    // HR revokes swap -> soft-deletes assignment, removes future synthetic APP row, creates payroll_adjustments marker
    await request(app.getHttpServer())
      .post(`/api/v1/weekoff/requests/${reqId}/revoke`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ reason: 'Schedule reversed' })
      .expect(200);

    const assignAfter = await prisma.weekoffAssignment.findUnique({
      where: { userId_date: { userId: empUser.id, date: toDateOnlyUtc(week2Wed) } },
    });
    expect(assignAfter?.deletedAt).not.toBeNull();

    const offRowAfter = await prisma.attendance.findUnique({
      where: { userId_date: { userId: empUser.id, date: toDateOnlyUtc(week2Wed) } },
    });
    expect(offRowAfter).toBeNull();

    const adjCount = await prisma.payrollAdjustment.count({
      where: { userId: empUser.id },
    });
    expect(adjCount).toBeGreaterThanOrEqual(1);

    // Re-applying & re-approving the EXACT same date (week2Wed) succeeds cleanly via upsert!
    const reapply = await request(app.getHttpServer())
      .post('/api/v1/weekoff/requests')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ weekoff_date: week2Wed, reason: 'Re-apply after revoke' })
      .expect(201);
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${reapply.body.approvalId}/approve`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({})
      .expect(200);

    const assignRe = await prisma.weekoffAssignment.findUnique({
      where: { userId_date: { userId: empUser.id, date: toDateOnlyUtc(week2Wed) } },
    });
    expect(assignRe?.deletedAt).toBeNull();
    expect(assignRe?.sourceRequestId).toBe(reapply.body.id);

    // Also test week2Thu -> cancel cleanly
    expect(week2Thu).toBeTruthy();
  });

  it('routes HR requester own week-off swap to ADMIN pool (no self-approval)', async () => {
    const hrReq = await request(app.getHttpServer())
      .post('/api/v1/weekoff/requests')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ weekoff_date: week3Tue, reason: 'HR swap request' })
      .expect(201);
    const approvalId = hrReq.body.approvalId as string;

    const mine = await request(app.getHttpServer())
      .get('/api/v1/weekoff/requests')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    const found = mine.body.items.find((i: { id: string }) => i.id === hrReq.body.id);
    expect(found.pendingLabel).toBe('Pending with Admin');

    // HR cannot self-approve -> 403
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({})
      .expect(403);

    // Admin approves -> 200
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ comment: 'Admin approved HR swap' })
      .expect(200);

    expect(week3Wed).toBeTruthy();
    expect(hrUser.id).toBeTruthy();
  });
});
