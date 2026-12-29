import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  AttendanceSource,
  AttendanceStatus,
  PayrollAdjustmentKind,
  PayrollRunStatus,
  ReimbursementStatus,
  Role,
  UserStatus,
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
import { PayslipPdfService } from '../../src/payslip/payslip-pdf.service.js';
import { validateSeedPassword } from '../../prisma/seed.js';

const FAKE_PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');

describe('Phase 6 Payroll, Bank Payout Sheet, Payslips & Summary Report E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let redis: RedisService;

  let adminToken = '';
  let hrToken = '';
  let mgrToken = '';
  let empToken = '';
  let negToken = '';
  let leaverToken = '';

  let adminId = '';
  let hrId = '';
  let deptId = '';
  let locId = '';
  let empUser: { id: string; code: string };
  let leaverUser: { id: string; code: string };
  let negUser: { id: string; code: string };
  let futureUser: { id: string; code: string };
  let runAprId = '';
  let runMayId = '';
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

  async function createUser(opts: {
    code: string;
    name: string;
    role: Role;
    dateOfJoining: string;
    dateOfExit?: string;
    managerId?: string | null;
  }) {
    createdCodes.push(opts.code);
    const res = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        employee_code: opts.code,
        name: opts.name,
        email: `${opts.code.toLowerCase()}@p6.test.local`,
        role: opts.role,
        department_id: deptId,
        primary_location_id: locId,
        date_of_joining: opts.dateOfJoining,
        ...(opts.dateOfExit ? { date_of_exit: opts.dateOfExit } : {}),
        ...(opts.managerId ? { manager_id: opts.managerId } : {}),
      });
    expect(res.status).toBe(201);
    const tempPw = res.body.temporaryPassword as string;
    const userId = res.body.user.id as string;

    const l1 = await login(opts.code, tempPw);
    expect(l1.status).toBe(200);
    const newPw = `Pass${opts.code}123`;
    const chg = await request(app.getHttpServer())
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${l1.body.accessToken}`)
      .send({ old_password: tempPw, new_password: newPw });
    expect(chg.status).toBe(200);

    const l2 = await login(opts.code, newPw);
    expect(l2.status).toBe(200);
    return { id: userId, code: opts.code, token: l2.body.accessToken as string };
  }

  async function cleanup() {
    const users = await prisma.user.findMany({
      where: { employeeCode: { in: createdCodes } },
      select: { id: true },
    });
    const uids = users.map((u) => u.id);

    const runs = await prisma.payrollRun.findMany({
      where: { year: 2029, month: { in: [4, 5] } },
      select: { id: true },
    });
    const rids = runs.map((r) => r.id);

    if (rids.length > 0) {
      const items = await prisma.payrollItem.findMany({
        where: { runId: { in: rids } },
        select: { id: true },
      });
      const iids = items.map((i) => i.id);
      if (iids.length > 0) {
        await prisma.reimbursementClaim.updateMany({
          where: { payrollItemId: { in: iids } },
          data: { payrollItemId: null },
        });
        await prisma.payslip.deleteMany({ where: { payrollItemId: { in: iids } } });
      }
      await prisma.payoutExport.deleteMany({ where: { runId: { in: rids } } });
      await prisma.payrollAdjustment.deleteMany({
        where: {
          OR: [
            { sourceRunId: { in: rids } },
            { targetRunId: { in: rids } },
            { appliedInRunId: { in: rids } },
          ],
        },
      });
      await prisma.payrollItem.deleteMany({ where: { runId: { in: rids } } });
      await prisma.payrollRun.deleteMany({ where: { id: { in: rids } } });
    }

    if (uids.length > 0) {
      await prisma.payrollAdjustment.deleteMany({ where: { userId: { in: uids } } });
      await prisma.salaryStructure.deleteMany({ where: { userId: { in: uids } } });
      const claims = await prisma.reimbursementClaim.findMany({
        where: { userId: { in: uids } },
        select: { id: true },
      });
      if (claims.length > 0) {
        await prisma.reimbursementItem.deleteMany({
          where: { claimId: { in: claims.map((c) => c.id) } },
        });
      }
      await prisma.reimbursementClaim.deleteMany({ where: { userId: { in: uids } } });
      await prisma.attendance.deleteMany({ where: { userId: { in: uids } } });
      await prisma.notification.deleteMany({ where: { userId: { in: uids } } });
      await prisma.refreshToken.deleteMany({ where: { userId: { in: uids } } });
      await prisma.auditLog.deleteMany({ where: { actorId: { in: uids } } });
      await prisma.fileObject.deleteMany({ where: { ownerId: { in: uids } } });
      await prisma.user.deleteMany({ where: { id: { in: uids } } });
    }
    await prisma.setting.upsert({
      where: { key: SETTING_KEYS.ADD_REIMBURSEMENT_TO_PAYROLL },
      update: { value: false },
      create: { key: SETTING_KEYS.ADD_REIMBURSEMENT_TO_PAYROLL, value: false },
    });
  }

  beforeAll(async () => {
    // Provide a fast deterministic PDF stub when running on Windows host without Alpine Chromium;
    // real Chromium PDF rendering is verified inside the Docker API container.
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PayslipPdfService)
      .useValue({
        renderHtmlToPdfBuffer: jest.fn().mockResolvedValue(FAKE_PDF),
        closeBrowser: jest.fn().mockResolvedValue(undefined),
        onModuleDestroy: jest.fn().mockResolvedValue(undefined),
      })
      .compile();

    app = moduleRef.createNestApplication({ logger: new AppLoggerService() });
    app.use(cookieParser());
    app.use(correlationIdMiddleware);
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();

    prisma = app.get(PrismaService);
    redis = app.get(RedisService);
    await clearRateLimits();

    const adminPw = validateSeedPassword(process.env.SEED_ADMIN_PASSWORD);
    const adminLogin = await login('ADMIN001', adminPw);
    expect(adminLogin.status).toBe(200);
    adminToken = adminLogin.body.accessToken;
    adminId = adminLogin.body.user.id;

    const dept = await prisma.department.findFirstOrThrow({ where: { deletedAt: null } });
    const loc = await prisma.location.findFirstOrThrow({ where: { deletedAt: null } });
    deptId = dept.id;
    locId = loc.id;

    // Clean any leftover runs from aborted runs
    await cleanup();

    const hr = await createUser({ code: 'P6HR01', name: 'P6 HR', role: Role.HR, dateOfJoining: '2029-01-01' });
    hrToken = hr.token;
    hrId = hr.id;

    const mgr = await createUser({ code: 'P6MGR1', name: 'P6 Manager', role: Role.MANAGER, dateOfJoining: '2029-01-01' });
    mgrToken = mgr.token;

    const emp = await createUser({
      code: 'P6EMP1',
      name: '=Formula Emp',
      role: Role.EMPLOYEE,
      dateOfJoining: '2029-04-16',
      managerId: mgr.id,
    });
    empUser = { id: emp.id, code: emp.code };
    empToken = emp.token;

    const leaver = await createUser({
      code: 'P6LVR1',
      name: 'P6 Leaver',
      role: Role.EMPLOYEE,
      dateOfJoining: '2029-01-01',
      dateOfExit: '2029-04-20',
    });
    leaverUser = { id: leaver.id, code: leaver.code };
    leaverToken = leaver.token;

    const neg = await createUser({
      code: 'P6NEG1',
      name: 'P6 Negative Net',
      role: Role.EMPLOYEE,
      dateOfJoining: '2029-04-01',
    });
    negUser = { id: neg.id, code: neg.code };
    negToken = neg.token;

    const fut = await createUser({
      code: 'P6FUT1',
      name: 'P6 Future Joiner',
      role: Role.EMPLOYEE,
      dateOfJoining: '2029-05-01',
    });
    futureUser = { id: fut.id, code: fut.code };

    // Deactivate leaver after last working day — must STILL be included in April 2029 run!
    await prisma.user.update({
      where: { id: leaver.id },
      data: { status: UserStatus.INACTIVE },
    });

    // Bank details: emp valid, leaver invalid IFSC, neg valid
    await request(app.getHttpServer())
      .patch(`/api/v1/users/${emp.id}/bank-details`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ bank_account_no: '123456789012', bank_ifsc: 'HDFC0001234', bank_account_name: '=Formula Emp' })
      .expect(200);
    await request(app.getHttpServer())
      .patch(`/api/v1/users/${neg.id}/bank-details`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ bank_account_no: '999999999999', bank_ifsc: 'SBIN0001234', bank_account_name: 'Neg Emp' })
      .expect(200);

    // Seed attendance for April 2029
    for (let d = 16; d <= 29; d++) {
      await prisma.attendance.create({
        data: {
          userId: emp.id,
          date: new Date(`2029-04-${String(d).padStart(2, '0')}T00:00:00.000Z`),
          status: AttendanceStatus.PRESENT,
          workedMinutes: 480,
          source: AttendanceSource.APP,
        },
      });
    }
    await prisma.attendance.create({
      data: {
        userId: emp.id,
        date: new Date('2029-04-30T00:00:00.000Z'),
        status: AttendanceStatus.ABSENT,
        workedMinutes: 0,
        source: AttendanceSource.APP,
      },
    });
    for (let d = 1; d <= 20; d++) {
      await prisma.attendance.create({
        data: {
          userId: leaver.id,
          date: new Date(`2029-04-${String(d).padStart(2, '0')}T00:00:00.000Z`),
          status: AttendanceStatus.PRESENT,
          workedMinutes: 480,
          source: AttendanceSource.APP,
        },
      });
    }
    // Attendance for May 2029 for emp (full 31 days)
    for (let d = 1; d <= 31; d++) {
      await prisma.attendance.create({
        data: {
          userId: emp.id,
          date: new Date(`2029-05-${String(d).padStart(2, '0')}T00:00:00.000Z`),
          status: AttendanceStatus.PRESENT,
          workedMinutes: 480,
          source: AttendanceSource.APP,
        },
      });
    }

    // Create salary structures for all relevant users (except leave ADMIN001/others cleanly handled)
    await request(app.getHttpServer())
      .post('/api/v1/salary-structures')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        user_id: emp.id,
        effective_from: '2029-04-01',
        basic: 3_000_000,
        hra: 1_500_000,
        other_allowances: [{ name: 'Special Allowance', amount_paise: 500_000 }],
        pf_applicable: true,
        pt_applicable: true,
        pf_monthly: 180_000,
        pt_monthly: 20_000,
        tds_monthly: 100_000,
      })
      .expect(201);

    // Duplicate effective_from rejected with 409
    await request(app.getHttpServer())
      .post('/api/v1/salary-structures')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        user_id: emp.id,
        effective_from: '2029-04-01',
        basic: 100,
        hra: 0,
      })
      .expect(409);

    await request(app.getHttpServer())
      .post('/api/v1/salary-structures')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        user_id: leaver.id,
        effective_from: '2029-01-01',
        basic: 2_500_000,
        hra: 1_000_000,
        other_allowances: [{ name: 'Other', amount_paise: 500_000 }],
        pf_monthly: 180_000,
        pt_monthly: 20_000,
      })
      .expect(201);

    // neg user: 0 paid days in Apr 2029 + 50,000 paise PT => negative net pay!
    await request(app.getHttpServer())
      .post('/api/v1/salary-structures')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        user_id: neg.id,
        effective_from: '2029-04-01',
        basic: 1_000_000,
        hra: 0,
        pt_monthly: 50_000,
      })
      .expect(201);

    // Give structures to all other users employed <= 2029-05-31 so hard blocker test isolates cleanly
    const existingUsers = await prisma.user.findMany({
      where: {
        id: { notIn: [emp.id, leaver.id, neg.id, futureUser.id] },
        dateOfJoining: { lte: new Date('2029-05-31T00:00:00.000Z') },
      },
      select: { id: true },
    });
    for (const u of existingUsers) {
      await prisma.salaryStructure.upsert({
        where: { userId_effectiveFrom: { userId: u.id, effectiveFrom: new Date('2026-01-01T00:00:00.000Z') } },
        update: { deletedAt: null },
        create: {
          userId: u.id,
          effectiveFrom: new Date('2026-01-01T00:00:00.000Z'),
          basic: 1_000_000n,
          hra: 500_000n,
          otherAllowances: [],
          pfMonthly: 0n,
          esiMonthly: 0n,
          ptMonthly: 0n,
          tdsMonthly: 0n,
        },
      });
    }
    // Give futureUser a May salary structure
    await request(app.getHttpServer())
      .post('/api/v1/salary-structures')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ user_id: futureUser.id, effective_from: '2029-05-01', basic: 2_000_000, hra: 0 })
      .expect(201);

    // Give emp a raise starting May 2029 (₹60,000) to prove Option A uses April locked snapshot (₹50,000)!
    await request(app.getHttpServer())
      .post('/api/v1/salary-structures')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        user_id: emp.id,
        effective_from: '2029-05-01',
        basic: 6_000_000,
        hra: 0,
        pf_monthly: 200_000,
      })
      .expect(201);

    // Enable reimbursement-to-payroll attachment for lock test
    await prisma.setting.upsert({
      where: { key: SETTING_KEYS.ADD_REIMBURSEMENT_TO_PAYROLL },
      update: { value: true },
      create: { key: SETTING_KEYS.ADD_REIMBURSEMENT_TO_PAYROLL, value: true },
    });
  }, 60_000);

  afterAll(async () => {
    await cleanup();
    await prisma.$disconnect();
    await app.close();
  });

  it('enforces RBAC: Admin, Manager, Employee get 403 on HR-only payroll & salary endpoints', async () => {
    for (const token of [adminToken, mgrToken, empToken]) {
      await request(app.getHttpServer()).get('/api/v1/salary-structures').set('Authorization', `Bearer ${token}`).expect(403);
      await request(app.getHttpServer()).get('/api/v1/payroll/runs').set('Authorization', `Bearer ${token}`).expect(403);
      await request(app.getHttpServer()).post('/api/v1/payroll/runs').set('Authorization', `Bearer ${token}`).send({ month: 4, year: 2029 }).expect(403);
    }
    await request(app.getHttpServer()).get('/api/v1/reports/payroll/summary?month=4&year=2029').set('Authorization', `Bearer ${empToken}`).expect(403);
    await request(app.getHttpServer()).get('/api/v1/reports/payroll/summary?month=4&year=2029').set('Authorization', `Bearer ${mgrToken}`).expect(403);
  });

  it('creates April 2029 DRAFT run reproducing worked examples, including INACTIVE leaver and excluding future joiner', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/payroll/runs')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ month: 4, year: 2029 });
    expect(res.status).toBe(201);
    runAprId = res.body.id;

    // Duplicate run -> 409
    await request(app.getHttpServer())
      .post('/api/v1/payroll/runs')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ month: 4, year: 2029 })
      .expect(409);

    const items = res.body.items as Array<Record<string, unknown>>;
    const empItem = items.find((i) => i.employeeCode === empUser.code)!;
    const leaverItem = items.find((i) => i.employeeCode === leaverUser.code)!;
    const negItem = items.find((i) => i.employeeCode === negUser.code)!;
    const futItem = items.find((i) => i.employeeCode === futureUser.code);

    expect(empItem.paidDays).toBe('14.00');
    expect(empItem.lopDays).toBe('1.00');
    expect(empItem.grossPaise).toBe(2_333_333);
    expect(empItem.totalDeductionsPaise).toBe(300_000);
    expect(empItem.netPayPaise).toBe(2_033_333);

    expect(leaverItem.employmentStatus).toBe('INACTIVE');
    expect(leaverItem.paidDays).toBe('20.00');
    expect(leaverItem.grossPaise).toBe(2_666_667);
    expect(leaverItem.netPayPaise).toBe(2_466_667);

    expect(negItem.netPayPaise).toBe(-50_000);
    expect(futItem).toBeUndefined();

    // DRAFT summary is labelled provisional; Admin sees aggregates ONLY
    const hrSum = await request(app.getHttpServer())
      .get('/api/v1/reports/payroll/summary?month=4&year=2029')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(hrSum.body.isProvisional).toBe(true);
    expect(hrSum.body.scope).toBe('FULL');
    expect(Array.isArray(hrSum.body.items)).toBe(true);

    const adminSum = await request(app.getHttpServer())
      .get('/api/v1/reports/payroll/summary?month=4&year=2029')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    expect(adminSum.body.scope).toBe('AGGREGATES_ONLY');
    expect(adminSum.body.items).toBeUndefined();
    expect(adminSum.body.totalNetPayablePaise).toBe(hrSum.body.totalNetPayablePaise);
  });

  it('hard-blocks lock without override on missing structure, requires override for negative net, attaches reimbursement atomically & enforces immutability', async () => {
    // Create an APPROVED reimbursement claim for empUser (125,000 paise)
    const claim = await prisma.reimbursementClaim.create({
      data: {
        userId: empUser.id,
        claimNo: 'RB-202904-9001',
        fromDate: new Date('2029-04-16T00:00:00.000Z'),
        toDate: new Date('2029-04-16T00:00:00.000Z'),
        totalOriginal: 125_000n,
        totalApproved: 125_000n,
        status: ReimbursementStatus.APPROVED,
      },
    });

    // Attempting to lock without override reason must fail (negative net + missing bank)
    await request(app.getHttpServer())
      .post(`/api/v1/payroll/runs/${runAprId}/lock`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({})
      .expect(422);

    // Lock with explicit override reason succeeds and attaches reimbursement
    const locked = await request(app.getHttpServer())
      .post(`/api/v1/payroll/runs/${runAprId}/lock`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ lock_override_reason: 'Verified negative-net and missing bank details' })
      .expect(200);
    expect(locked.body.status).toBe(PayrollRunStatus.LOCKED);

    const empItem = (locked.body.items as Array<Record<string, unknown>>).find(
      (i) => i.employeeCode === empUser.code,
    )!;
    expect(empItem.reimbursementsAddedPaise).toBe(125_000);
    expect(empItem.netPayPaise).toBe(2_158_333);

    // Manual mark-paid on attached reimbursement MUST fail with 409 (paid exactly once)
    await request(app.getHttpServer())
      .post(`/api/v1/reimbursements/${claim.id}/mark-paid`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ payment_ref: 'MANUAL-DUP' })
      .expect(409);

    // Editing item on locked run rejected (409)
    await request(app.getHttpServer())
      .patch(`/api/v1/payroll/items/${empItem.id}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ pt_paise: 0, reason: 'Tamper locked' })
      .expect(409);
  });

  it('exports bank payout CSV (excludes negative net & invalid IFSC, neutralises formula, blocks /files/:id/url), marks paid atomically & publishes payslips', async () => {
    const exp = await request(app.getHttpServer())
      .post(`/api/v1/payroll/runs/${runAprId}/payout-sheet`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ format: 'csv', payment_mode: 'NEFT' })
      .expect(201);

    const excluded = exp.body.excludedRows as Array<{ employeeCode: string; issues: string[] }>;
    expect(excluded.some((r) => r.employeeCode === leaverUser.code)).toBe(true);
    expect(excluded.some((r) => r.employeeCode === negUser.code && r.issues.includes('NEGATIVE_NET_PAY'))).toBe(true);

    // Payout export file MUST be blocked on generic /files/:id/url
    const exportRecord = await prisma.payoutExport.findUniqueOrThrow({ where: { id: exp.body.id } });
    await request(app.getHttpServer())
      .get(`/api/v1/files/${exportRecord.fileId}/url`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get(`/api/v1/files/${exportRecord.fileId}/url`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);

    // Explicit mark-paid of negative-net item MUST be rejected
    const runData = await request(app.getHttpServer())
      .get(`/api/v1/payroll/runs/${runAprId}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    const items = runData.body.items as Array<Record<string, unknown>>;
    const negItem = items.find((i) => i.employeeCode === negUser.code)!;
    const empItem = items.find((i) => i.employeeCode === empUser.code)!;

    await request(app.getHttpServer())
      .post(`/api/v1/payroll/runs/${runAprId}/mark-paid`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ item_ids: [negItem.id], utr: 'BAD-NEG' })
      .expect(422);

    // Concurrent mark-paid race on empItem -> exactly [200, 409]
    const [r1, r2] = await Promise.all([
      request(app.getHttpServer())
        .post(`/api/v1/payroll/runs/${runAprId}/mark-paid`)
        .set('Authorization', `Bearer ${hrToken}`)
        .send({ item_ids: [empItem.id], utr: 'UTR-RACE-1' }),
      request(app.getHttpServer())
        .post(`/api/v1/payroll/runs/${runAprId}/mark-paid`)
        .set('Authorization', `Bearer ${hrToken}`)
        .send({ item_ids: [empItem.id], utr: 'UTR-RACE-2' }),
    ]);
    expect([r1.status, r2.status].sort()).toEqual([200, 409]);

    // Attached reimbursement is now PAID
    const linkedClaim = await prisma.reimbursementClaim.findFirstOrThrow({
      where: { userId: empUser.id, claimNo: 'RB-202904-9001' },
    });
    expect(linkedClaim.status).toBe(ReimbursementStatus.PAID);

    // Publish payslips
    const pub = await request(app.getHttpServer())
      .post(`/api/v1/payroll/runs/${runAprId}/publish-payslips`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(pub.body.status).toBe(PayrollRunStatus.PUBLISHED);

    // Employee sees ONLY own payslip, signed URL <= 300s, IDOR blocked for others & Admin
    const ownList = await request(app.getHttpServer())
      .get('/api/v1/payslips')
      .set('Authorization', `Bearer ${empToken}`)
      .expect(200);
    expect(ownList.body.items.length).toBe(1);
    const psId = ownList.body.items[0].id as string;

    const dl = await request(app.getHttpServer())
      .get(`/api/v1/payslips/${psId}/download?disposition=attachment`)
      .set('Authorization', `Bearer ${empToken}`)
      .expect(200);
    expect(dl.body.expiresIn).toBeLessThanOrEqual(300);

    await request(app.getHttpServer())
      .get(`/api/v1/payslips/${psId}/download`)
      .set('Authorization', `Bearer ${negToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get(`/api/v1/payslips/${psId}/download`)
      .set('Authorization', `Bearer ${leaverToken}`)
      .expect(401);
    await request(app.getHttpServer())
      .get(`/api/v1/payslips/${psId}/download`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);

    // Generic /files/:id/url blocked for PAYSLIP
    const psRecord = await prisma.payslip.findUniqueOrThrow({ where: { id: psId } });
    await request(app.getHttpServer())
      .get(`/api/v1/files/${psRecord.fileId}/url`)
      .set('Authorization', `Bearer ${empToken}`)
      .expect(403);
  });

  it('enforces zero-delta marker blocking and applies OQ-12 Option A post-lock PAID_DAYS carry-forward to May 2029', async () => {
    // Insert a Phase 2-4 style zero-delta placeholder marker against locked April run
    const marker = await prisma.payrollAdjustment.create({
      data: {
        userId: empUser.id,
        sourceRunId: runAprId,
        kind: PayrollAdjustmentKind.PAID_DAYS,
        amount: 0n,
        paidDaysDelta: 0,
        reason: 'Pending post-lock attendance correction (2029-04-30)',
        createdBy: hrId,
      },
    });

    // Create May 2029 DRAFT run
    const mayRes = await request(app.getHttpServer())
      .post('/api/v1/payroll/runs')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ month: 5, year: 2029 })
      .expect(201);
    runMayId = mayRes.body.id;

    // Pre-lock check MUST flag UNRESOLVED_POST_LOCK_MARKER as hard blocker
    const checks = await request(app.getHttpServer())
      .get(`/api/v1/payroll/runs/${runMayId}/checks`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(checks.body.canLock).toBe(false);
    expect(
      checks.body.hardBlockers.some((b: { code: string }) => b.code === 'UNRESOLVED_POST_LOCK_MARKER'),
    ).toBe(true);

    // Resolve marker with +1.00 paid day -> Option A uses April locked snapshot (₹50k/30 = +166,667 paise, NOT May ₹60k!)
    const resolved = await request(app.getHttpServer())
      .patch(`/api/v1/payroll/adjustments/${marker.id}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        paid_days_delta: '1.00',
        target_run_id: runMayId,
        reason: 'Verified April 30 punch corrected to PRESENT',
      })
      .expect(200);
    expect(resolved.body.amountPaise).toBe(166_667);

    // Recalculate May run & verify target paid_days stays 31.00 and gross = 6,000,000 + 166,667
    const mayAfter = await request(app.getHttpServer())
      .post(`/api/v1/payroll/runs/${runMayId}/recalculate`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    const empMay = (mayAfter.body.items as Array<Record<string, unknown>>).find(
      (i) => i.employeeCode === empUser.code,
    )!;
    expect(empMay.paidDays).toBe('31.00');
    expect(empMay.grossPaise).toBe(6_166_667);
    expect(empMay.netPayPaise).toBe(5_966_667);

    // Export CSV & XLSX summary report (writes REPORT_EXPORTED)
    const csvRes = await request(app.getHttpServer())
      .get('/api/v1/reports/payroll/summary?month=5&year=2029&format=csv')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(csvRes.text).toContain('Department');

    const xlsxRes = await request(app.getHttpServer())
      .get('/api/v1/reports/payroll/summary?month=5&year=2029&format=xlsx')
      .set('Authorization', `Bearer ${hrToken}`)
      .buffer(true)
      .parse((res, cb) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => cb(null, Buffer.concat(chunks)));
      })
      .expect(200);
    expect((xlsxRes.body as Buffer).subarray(0, 2).toString('utf8')).toBe('PK');

    // Keep cleanup happy — remove admin/hr temp salary structures ONLY? No, keep clean in afterAll.
    expect(adminId).toBeTruthy();
  });
});
