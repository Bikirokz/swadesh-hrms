import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  AttendanceSource,
  AttendanceStatus,
  LeaveStatus,
  PayrollRunStatus,
  ReimbursementStatus,
  Role,
  UserStatus,
  WeekDay,
} from '@prisma/client';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { SETTING_KEYS } from '@hrms/shared';
import { AppModule } from '../../src/app.module.js';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter.js';
import { AppLoggerService } from '../../src/common/logging/app-logger.service.js';
import { correlationIdMiddleware } from '../../src/common/middleware/correlation-id.middleware.js';
import { PrismaService } from '../../src/common/prisma/prisma.service.js';
import { RedisService } from '../../src/common/redis/redis.service.js';
import { getCompanyLocalDate } from '../../src/common/crypto/crypto.util.js';
import { addDaysToDateStr, toDateOnlyUtc } from '../../src/attendance/geofence.util.js';
import { validateSeedPassword } from '../../prisma/seed.js';

describe('Phase 7 Detail Reports, 12-Tile HR Dashboard & Reconciliation E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let redis: RedisService;

  let adminToken = '';
  let hrToken = '';
  let mgrToken = '';
  let deptId = '';
  let otherDeptId = '';
  let locId = '';
  let otherLocId = '';
  let leaveTypeId = '';
  let todayStr = '';
  let nwdDateStr = '';
  let monthStr = '';
  const createdCodes: string[] = [];

  async function clearCachesAndLimits() {
    const keys = await redis.client.keys('rl:*');
    if (keys.length > 0) await redis.client.del(...keys);
    const dashKeys = await redis.client.keys('hr-dashboard:*');
    if (dashKeys.length > 0) await redis.client.del(...dashKeys);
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
    deptId: string;
    locId: string;
    managerId?: string;
    defaultWeeklyOffDay?: WeekDay;
    doj?: string;
  }) {
    createdCodes.push(opts.code);
    const res = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        employee_code: opts.code,
        name: opts.name,
        email: `${opts.code.toLowerCase()}@p7.test.local`,
        role: opts.role,
        department_id: opts.deptId,
        primary_location_id: opts.locId,
        date_of_joining: opts.doj ?? '2026-01-01',
        ...(opts.managerId ? { manager_id: opts.managerId } : {}),
        ...(opts.defaultWeeklyOffDay ? { default_weekly_off_day: opts.defaultWeeklyOffDay } : {}),
      });
    expect(res.status).toBe(201);
    const tempPw = res.body.temporaryPassword as string;
    const userId = res.body.user.id as string;
    const l1 = await login(opts.code, tempPw);
    const newPw = `Pass${opts.code}123`;
    await request(app.getHttpServer())
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${l1.body.accessToken}`)
      .send({ old_password: tempPw, new_password: newPw })
      .expect(200);
    const l2 = await login(opts.code, newPw);
    expect(l2.status).toBe(200);
    return { id: userId, code: opts.code, token: l2.body.accessToken as string };
  }

  async function cleanup() {
    const runs = await prisma.payrollRun.findMany({
      where: { year: 2030, month: 1 },
      select: { id: true },
    });
    if (runs.length > 0) {
      await prisma.payrollItem.deleteMany({ where: { runId: { in: runs.map((r) => r.id) } } });
      await prisma.payrollRun.deleteMany({ where: { id: { in: runs.map((r) => r.id) } } });
    }
    const users = await prisma.user.findMany({
      where: { employeeCode: { in: createdCodes } },
      select: { id: true },
    });
    const uids = users.map((u) => u.id);
    if (uids.length > 0) {
      await prisma.salaryStructure.deleteMany({ where: { userId: { in: uids } } });
      await prisma.payrollAdjustment.deleteMany({ where: { userId: { in: uids } } });
      await prisma.approvalStep.deleteMany({
        where: { approval: { requesterId: { in: uids } } },
      });
      await prisma.approval.deleteMany({ where: { requesterId: { in: uids } } });
      await prisma.leaveRequestAllocation.deleteMany({
        where: { request: { userId: { in: uids } } },
      });
      await prisma.leaveRequest.deleteMany({ where: { userId: { in: uids } } });
      await prisma.leaveBalance.deleteMany({ where: { userId: { in: uids } } });
      await prisma.reimbursementItem.deleteMany({
        where: { claim: { userId: { in: uids } } },
      });
      await prisma.reimbursementClaim.deleteMany({ where: { userId: { in: uids } } });
      await prisma.attendance.deleteMany({ where: { userId: { in: uids } } });
      await prisma.employeeDocument.deleteMany({
        where: { OR: [{ userId: { in: uids } }, { uploadedBy: { in: uids } }] },
      });
      await prisma.fileObject.deleteMany({ where: { ownerId: { in: uids } } });
      await prisma.userLocation.deleteMany({ where: { userId: { in: uids } } });
      await prisma.notification.deleteMany({ where: { userId: { in: uids } } });
      await prisma.refreshToken.deleteMany({ where: { userId: { in: uids } } });
      await prisma.auditLog.deleteMany({ where: { actorId: { in: uids } } });
      await prisma.user.updateMany({ where: { managerId: { in: uids } }, data: { managerId: null } });
      await prisma.user.deleteMany({ where: { id: { in: uids } } });
    }
    await prisma.holiday.deleteMany({ where: { name: 'P7 Test Holiday' } });
    await prisma.location.deleteMany({ where: { name: 'P7 Holiday Office' } });
    await prisma.department.deleteMany({ where: { name: 'P7 Other Dept' } });
    await clearCachesAndLimits();
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication({ logger: new AppLoggerService() });
    app.use(cookieParser());
    app.use(correlationIdMiddleware);
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    prisma = app.get(PrismaService);
    redis = app.get(RedisService);
    await clearCachesAndLimits();

    todayStr = getCompanyLocalDate('Asia/Kolkata');
    nwdDateStr = addDaysToDateStr(todayStr, -1);
    monthStr = todayStr.slice(0, 7);

    const adminPw = validateSeedPassword(process.env.SEED_ADMIN_PASSWORD);
    const al = await login('ADMIN001', adminPw);
    adminToken = al.body.accessToken;

    const dept = await prisma.department.findFirstOrThrow({ where: { deletedAt: null } });
    deptId = dept.id;
    const otherDept = await prisma.department.upsert({
      where: { name: 'P7 Other Dept' },
      update: { deletedAt: null },
      create: { name: 'P7 Other Dept' },
    });
    otherDeptId = otherDept.id;

    const loc = await prisma.location.findFirstOrThrow({ where: { deletedAt: null } });
    locId = loc.id;
    const holLoc = await prisma.location.create({
      data: { name: 'P7 Holiday Office', latitude: 22.5, longitude: 88.3, radiusM: 100, isActive: true },
    });
    otherLocId = holLoc.id;

    const lt = await prisma.leaveType.findFirstOrThrow({ where: { code: 'CASUAL', deletedAt: null } });
    leaveTypeId = lt.id;

    const hr = await createUser({ code: 'P7HR01', name: 'P7 HR', role: Role.HR, deptId, locId });
    hrToken = hr.token;

    const mgr = await createUser({ code: 'P7MGR1', name: 'P7 Mgr', role: Role.MANAGER, deptId, locId });
    mgrToken = mgr.token;

    const uPres = await createUser({
      code: 'P7PRS1',
      name: '=Formula Pres',
      role: Role.EMPLOYEE,
      deptId,
      locId,
      managerId: mgr.id,
    });
    const uFullLeave = await createUser({
      code: 'P7FLV1',
      name: 'P7 Full Leave',
      role: Role.EMPLOYEE,
      deptId,
      locId,
      managerId: mgr.id,
    });
    const uHalfLeave = await createUser({
      code: 'P7HLV1',
      name: 'P7 Half Leave',
      role: Role.EMPLOYEE,
      deptId: otherDeptId,
      locId,
    });
    const uWeekoff = await createUser({
      code: 'P7WOF1',
      name: 'P7 Weekoff',
      role: Role.EMPLOYEE,
      deptId: otherDeptId,
      locId,
      defaultWeeklyOffDay: [
        WeekDay.SUNDAY,
        WeekDay.MONDAY,
        WeekDay.TUESDAY,
        WeekDay.WEDNESDAY,
        WeekDay.THURSDAY,
        WeekDay.FRIDAY,
        WeekDay.SATURDAY,
      ][new Date(`${todayStr}T00:00:00.000Z`).getUTCDay()],
    });
    const uHoliday = await createUser({
      code: 'P7HOL1',
      name: 'P7 Holiday',
      role: Role.EMPLOYEE,
      deptId: otherDeptId,
      locId: otherLocId,
    });
    const uInact = await createUser({
      code: 'P7INA1',
      name: 'P7 Inactive',
      role: Role.EMPLOYEE,
      deptId: otherDeptId,
      locId,
    });
    await prisma.user.update({ where: { id: uInact.id }, data: { status: UserStatus.INACTIVE } });

    const todayDate = new Date(`${todayStr}T00:00:00.000Z`);
    // Holiday for otherLocId today
    await prisma.holiday.create({
      data: { date: todayDate, name: 'P7 Test Holiday', locationId: otherLocId },
    });
    // Full-day leave today
    await prisma.leaveRequest.create({
      data: {
        userId: uFullLeave.id,
        leaveTypeId,
        fromDate: todayDate,
        toDate: todayDate,
        isHalfDay: false,
        days: 1,
        reason: 'SECRET_MEDICAL_REASON_DO_NOT_LEAK',
        status: LeaveStatus.APPROVED,
      },
    });
    // Half-day leave today (no punch yet -> onLeave)
    await prisma.leaveRequest.create({
      data: {
        userId: uHalfLeave.id,
        leaveTypeId,
        fromDate: todayDate,
        toDate: todayDate,
        isHalfDay: true,
        days: 0.5,
        reason: 'SECRET_HALF_DAY_REASON',
        status: LeaveStatus.APPROVED,
      },
    });
    // Punch today + non-working-day punch on yesterday (always distinct from todayStr, even on the 1st of a month)
    await prisma.attendance.create({
      data: {
        userId: uPres.id,
        date: todayDate,
        checkInAt: new Date(),
        status: AttendanceStatus.PRESENT,
        workedMinutes: 0,
        source: AttendanceSource.APP,
      },
    });
    await prisma.attendance.create({
      data: {
        userId: uPres.id,
        date: toDateOnlyUtc(nwdDateStr),
        status: AttendanceStatus.HOLIDAY,
        workedMinutes: 300,
        workedOnNonWorkingDay: true,
        source: AttendanceSource.APP,
      },
    });
    // Ensure unused refs referenced
    expect(uWeekoff.id).toBeTruthy();
    expect(uHoliday.id).toBeTruthy();
  }, 60_000);

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
    await app.close();
  });

  it('reconciles HR Dashboard Tiles 1-12 accurately against source APIs and exact precedence', async () => {
    const dash = await request(app.getHttpServer())
      .get('/api/v1/reports/hr-dashboard')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);

    const t = dash.body.tiles;
    // Tiles 1-3: total = active + inactive
    expect(t.totalEmployees).toBe(t.activeEmployees + t.inactiveEmployees);

    // Tiles 4-6 + notWorkingToday = employedActiveToday (with holiday, weekoff, full-day & half-day leave)
    expect(
      t.todayPresent + t.todayAbsent + t.employeesOnLeaveToday + t.notWorkingToday,
    ).toBe(t.employedActiveToday);
    expect(t.notWorkingToday).toBeGreaterThanOrEqual(2);
    expect(t.employeesOnLeaveToday).toBeGreaterThanOrEqual(2);
    expect(t.todayPresent).toBeGreaterThanOrEqual(1);
    expect(t.isTodayProvisional).toBe(true);

    // Tile 10 == GET /approvals/overview count; ageing split sums to total
    const ov = await request(app.getHttpServer())
      .get('/api/v1/approvals/overview')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(t.pendingApprovals.total).toBe(ov.body.items.length);
    const bandSum =
      t.pendingApprovals.byAgeingBand.NORMAL +
      t.pendingApprovals.byAgeingBand.AGEING +
      t.pendingApprovals.byAgeingBand.OVERDUE;
    expect(bandSum).toBe(t.pendingApprovals.total);

    // Tile 12 reconciles to reimbursement approved-vs-paid summary to the paise
    const monthStart = `${monthStr}-01`;
    const lastDay = new Date(Date.UTC(Number(monthStr.slice(0, 4)), Number(monthStr.slice(5, 7)), 0))
      .getUTCDate();
    const monthEnd = `${monthStr}-${String(lastDay).padStart(2, '0')}`;
    const avp = await request(app.getHttpServer())
      .get(`/api/v1/reports/reimbursements/approved-vs-paid?from=${monthStart}&to=${monthEnd}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(t.monthlyReimbursementSummary.totalApprovedPaise).toBe(avp.body.summary.totalApprovedPaise);
    expect(t.monthlyReimbursementSummary.paidAmountPaise).toBe(avp.body.summary.paidAmountPaise);

    // Tile 7 == monthly-summary attendancePct when scoped to same range
    const from = monthStart;
    const ms = await request(app.getHttpServer())
      .get(`/api/v1/reports/attendance/monthly-summary?month=${monthStr}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    const aggP = ms.body.items.reduce((s: number, r: { present: number }) => s + r.present, 0);
    const aggH = ms.body.items.reduce((s: number, r: { halfDay: number }) => s + r.halfDay, 0);
    const aggA = ms.body.items.reduce((s: number, r: { absent: number }) => s + r.absent, 0);
    const expectedPct =
      aggP + aggH + aggA > 0
        ? Math.round(((aggP + 0.5 * aggH) / (aggP + aggH + aggA)) * 10000) / 100
        : 0;
    const dashMonth = await request(app.getHttpServer())
      .get(`/api/v1/reports/hr-dashboard?from=${from}&to=${todayStr}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(dashMonth.body.tiles.attendancePct).toBe(expectedPct);

    // Tile 11 payroll reconciliation check against an explicit run month (2030-01)
    const hrUser = await prisma.user.findUniqueOrThrow({ where: { employeeCode: 'P7HR01' } });
    const run = await prisma.payrollRun.create({
      data: { month: 1, year: 2030, status: PayrollRunStatus.DRAFT, calendarDays: 31, createdBy: hrUser.id },
    });
    await prisma.payrollItem.create({
      data: {
        runId: run.id,
        userId: hrUser.id,
        paidDays: 31,
        lopDays: 0,
        salarySnapshot: {},
        earnings: {},
        deductions: {},
        reimbursementsAdded: 50_000n,
        adjustmentsTotal: 0n,
        gross: 3_000_000n,
        totalDeductions: 200_000n,
        netPay: 2_850_000n,
      },
    });
    const dashPay = await request(app.getHttpServer())
      .get('/api/v1/reports/hr-dashboard?from=2030-01-01&to=2030-01-31')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(dashPay.body.tiles.monthlyPayrollSummary.scope).toBe('AGGREGATES_ONLY');
    expect(dashPay.body.tiles.monthlyPayrollSummary.totalNetPayablePaise).toBe(2_850_000);
    expect(dashPay.body.tiles.monthlyPayrollSummary.isProvisional).toBe(true);
    expect(dashPay.body.tiles.monthlyPayrollSummary.items).toBeUndefined();
  });

  it('serves all 4 v1.1 detail reports with privacy omissions, CSV formula neutralization, exports & row cap', async () => {
    const from = `${monthStr}-01`;
    // On the 1st of a month, nwdDateStr falls on the last day of the prior month; widen range deterministically.
    const reportFrom = nwdDateStr < from ? nwdDateStr : from;
    // Attendance detail CSV neutralises leading '='
    const attCsv = await request(app.getHttpServer())
      .get(`/api/v1/reports/attendance?from=${reportFrom}&to=${todayStr}&format=csv`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(attCsv.text).toContain("'=Formula Pres");

    // Non-working-day punches returns the holiday punch
    const nwd = await request(app.getHttpServer())
      .get(`/api/v1/reports/non-working-day-punches?from=${reportFrom}&to=${todayStr}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(nwd.body.items.length).toBeGreaterThanOrEqual(1);

    // Leave detail NEVER leaks leave reason or attachments
    const leaveRes = await request(app.getHttpServer())
      .get(`/api/v1/reports/leave?from=${from}&to=${todayStr}`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(200);
    expect(JSON.stringify(leaveRes.body)).not.toContain('SECRET_MEDICAL_REASON_DO_NOT_LEAK');
    expect(JSON.stringify(leaveRes.body)).not.toContain('SECRET_HALF_DAY_REASON');
    // Manager only sees direct report (uFullLeave), NOT uHalfLeave
    const codes = leaveRes.body.items.map((r: { employeeCode: string }) => r.employeeCode);
    expect(codes).toContain('P7FLV1');
    expect(codes).not.toContain('P7HLV1');

    // Reimbursements detail XLSX valid PK zip & HR/Admin only
    const reimbXlsx = await request(app.getHttpServer())
      .get(`/api/v1/reports/reimbursements?from=${from}&to=${todayStr}&format=xlsx`)
      .set('Authorization', `Bearer ${hrToken}`)
      .buffer(true)
      .parse((res, cb) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => cb(null, Buffer.concat(chunks)));
      })
      .expect(200);
    expect((reimbXlsx.body as Buffer).subarray(0, 2).toString('utf8')).toBe('PK');

    // Range cap > 366 days -> 400
    await request(app.getHttpServer())
      .get('/api/v1/reports/attendance?from=2025-01-01&to=2026-12-31')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(400);

    // Export row cap enforcement (temporarily lower setting to 1)
    const orig = await prisma.setting.findFirst({
      where: { key: SETTING_KEYS.REPORT_EXPORT_MAX_ROWS },
    });
    try {
      await prisma.setting.update({
        where: { key: SETTING_KEYS.REPORT_EXPORT_MAX_ROWS },
        data: { value: 1 },
      });
      await request(app.getHttpServer())
        .get(`/api/v1/reports/attendance?from=${reportFrom}&to=${todayStr}&format=csv`)
        .set('Authorization', `Bearer ${hrToken}`)
        .expect(422);
    } finally {
      await prisma.setting.update({
        where: { key: SETTING_KEYS.REPORT_EXPORT_MAX_ROWS },
        data: { value: orig?.value ?? 50_000 },
      });
    }
  });
});
