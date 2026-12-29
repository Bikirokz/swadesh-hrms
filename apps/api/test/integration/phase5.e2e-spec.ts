import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  PayrollRunStatus,
  ReimbursementStatus,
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

// Minimal valid 1x1 PNG buffer for real MinIO upload + magic-byte validation
const VALID_PNG = Buffer.from(
  '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
  'hex',
);

describe('Phase 5 Reimbursements, MinIO Bills, Approvals, Payouts & Reports E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let redis: RedisService;

  let adminToken = '';
  let hrToken = '';
  let mgrToken = '';
  let empToken = '';
  let nomgrToken = '';
  let otherToken = '';

  let adminId = '';
  let empUser: { id: string; code: string };
  let deptId = '';
  let locId = '';
  let payrollRunId = '';
  let payrollItemId = '';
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
    managerId?: string | null;
  }) {
    createdCodes.push(opts.code);
    const res = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        employee_code: opts.code,
        name: opts.name,
        email: `${opts.code.toLowerCase()}@p5.test.local`,
        role: opts.role,
        department_id: deptId,
        primary_location_id: locId,
        manager_id: opts.managerId ?? null,
        date_of_joining: '2025-01-01',
      })
      .expect(201);
    const tempPass = res.body.temporaryPassword as string;
    const tok = (await login(opts.code, tempPass).expect(200)).body
      .accessToken as string;
    return { id: res.body.user.id as string, code: opts.code, token: tok };
  }

  async function uploadBill(token: string, name = 'bill.png') {
    const res = await request(app.getHttpServer())
      .post('/api/v1/files')
      .set('Authorization', `Bearer ${token}`)
      .field('purpose', 'REIMBURSEMENT_BILL')
      .attach('file', VALID_PNG, name)
      .expect(201);
    return res.body.id as string;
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

    deptId = (await prisma.department.findFirstOrThrow({ where: { deletedAt: null } })).id;
    locId = (await prisma.location.findFirstOrThrow({ where: { deletedAt: null, isActive: true } })).id;

    const suf = Date.now().toString().slice(-5);
    hrToken = (await createUser({ code: `P5HR${suf}`, name: 'P5 HR', role: Role.HR })).token;
    const mgr = await createUser({ code: `P5M${suf}`, name: 'P5 Mgr', role: Role.MANAGER });
    mgrToken = mgr.token;
    const emp = await createUser({
      code: `P5E1${suf}`,
      name: '=Formula Emp',
      role: Role.EMPLOYEE,
      managerId: mgr.id,
    });
    empUser = { id: emp.id, code: emp.code };
    empToken = emp.token;
    nomgrToken = (
      await createUser({ code: `P5NM${suf}`, name: 'No Mgr Emp', role: Role.EMPLOYEE })
    ).token;
    otherToken = (
      await createUser({ code: `P5O${suf}`, name: 'Other Emp', role: Role.EMPLOYEE })
    ).token;
  }, 60_000);

  afterAll(async () => {
    const users = await prisma.user.findMany({
      where: { employeeCode: { in: createdCodes } },
      select: { id: true },
    });
    const uids = users.map((u) => u.id);
    if (uids.length > 0) {
      const claimIds = (
        await prisma.reimbursementClaim.findMany({
          where: { userId: { in: uids } },
          select: { id: true },
        })
      ).map((c) => c.id);
      const apprIds = (
        await prisma.approval.findMany({
          where: { requesterId: { in: uids } },
          select: { id: true },
        })
      ).map((a) => a.id);
      await prisma.auditLog.deleteMany({
        where: {
          OR: [
            { actorId: { in: uids } },
            { entityId: { in: [...claimIds, ...apprIds] } },
          ],
        },
      });
      await prisma.notification.deleteMany({ where: { userId: { in: uids } } });
      await prisma.approvalStep.deleteMany({ where: { approvalId: { in: apprIds } } });
      await prisma.approval.deleteMany({ where: { id: { in: apprIds } } });
      await prisma.reimbursementItem.deleteMany({ where: { claimId: { in: claimIds } } });
      await prisma.reimbursementClaim.deleteMany({ where: { id: { in: claimIds } } });
      await prisma.fileObject.deleteMany({ where: { ownerId: { in: uids } } });
      if (payrollItemId) {
        await prisma.payrollItem.deleteMany({ where: { id: payrollItemId } });
      }
      if (payrollRunId) {
        await prisma.payrollRun.deleteMany({ where: { id: payrollRunId } });
      }
      await prisma.refreshToken.deleteMany({ where: { userId: { in: uids } } });
      await prisma.user.deleteMany({ where: { id: { in: uids } } });
    }
    await app.close();
  }, 30_000);

  it('generates sequential RB-YYYYMM-#### claim numbers concurrently via advisory lock', async () => {
    const [d1, d2] = await Promise.all([
      request(app.getHttpServer())
        .post('/api/v1/reimbursements')
        .set('Authorization', `Bearer ${empToken}`)
        .send({ from_date: '2026-12-01', to_date: '2026-12-10' })
        .expect(201),
      request(app.getHttpServer())
        .post('/api/v1/reimbursements')
        .set('Authorization', `Bearer ${empToken}`)
        .send({ from_date: '2026-12-11', to_date: '2026-12-15' })
        .expect(201),
    ]);
    expect(d1.body.claimNo).toMatch(/^RB-\d{6}-\d{4}$/);
    expect(d2.body.claimNo).toMatch(/^RB-\d{6}-\d{4}$/);
    expect(d1.body.claimNo).not.toBe(d2.body.claimNo);
  });

  it('runs full lifecycle with MinIO bills, duplicate SHA-256 flag, amount reduction, signed URL, concurrent mark-paid & reports reconciliation', async () => {
    // Upload real PNG bill to MinIO (also rejects invalid magic bytes)
    await request(app.getHttpServer())
      .post('/api/v1/files')
      .set('Authorization', `Bearer ${empToken}`)
      .field('purpose', 'REIMBURSEMENT_BILL')
      .attach('file', Buffer.from('not a png'), 'fake.png')
      .expect(400);

    const bill1 = await uploadBill(empToken, 'cab1.png');
    const bill2 = await uploadBill(empToken, 'cab2-dup.png'); // same PNG bytes -> duplicate SHA-256!

    const draft = await request(app.getHttpServer())
      .post('/api/v1/reimbursements')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ from_date: '2026-12-01', to_date: '2026-12-10' })
      .expect(201);
    const claimId = draft.body.id as string;

    const item1 = await request(app.getHttpServer())
      .post(`/api/v1/reimbursements/${claimId}/items`)
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        expense_date: '2026-12-02',
        category: 'Travel',
        description: 'Airport cab',
        original_amount: 100000, // ₹1000.00
        bill_file_id: bill1,
      })
      .expect(201);

    const item2 = await request(app.getHttpServer())
      .post(`/api/v1/reimbursements/${claimId}/items`)
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        expense_date: '2026-12-03',
        category: 'Food',
        description: 'Lunch',
        original_amount: 50000, // ₹500.00
        bill_file_id: bill2,
      })
      .expect(201);
    expect(item2.body.duplicateBillFlag).toBe(true);

    // Submit claim
    const submitted = await request(app.getHttpServer())
      .post(`/api/v1/reimbursements/${claimId}/submit`)
      .set('Authorization', `Bearer ${empToken}`)
      .expect(200);
    const approvalId = submitted.body.approvalId as string;
    expect(submitted.body.status).toBe(ReimbursementStatus.SUBMITTED);
    expect(submitted.body.totalOriginal).toBe(150000);

    // Signed URL accessible by owner & direct Manager, blocked for unrelated user (403)
    const ownerUrl = await request(app.getHttpServer())
      .get(`/api/v1/reimbursements/${claimId}/items/${item1.body.id}/bill-url`)
      .set('Authorization', `Bearer ${empToken}`)
      .expect(200);
    expect(ownerUrl.body.url).toBeTruthy();

    await request(app.getHttpServer())
      .get(`/api/v1/reimbursements/${claimId}/items/${item1.body.id}/bill-url`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(200);
    await request(app.getHttpServer())
      .get(`/api/v1/reimbursements/${claimId}/items/${item1.body.id}/bill-url`)
      .set('Authorization', `Bearer ${otherToken}`)
      .expect(403);

    // Overview/history must NOT leak storageKey or signed URLs
    const ov = await request(app.getHttpServer())
      .get('/api/v1/approvals/overview?entity_type=REIMBURSEMENT')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(JSON.stringify(ov.body)).not.toContain('reimbursement_bill/');
    expect(JSON.stringify(ov.body)).not.toContain('X-Amz-Signature');

    // Reduction without remark -> 400; over original -> 400; valid reduction -> 200
    await request(app.getHttpServer())
      .patch(`/api/v1/reimbursements/${claimId}/items/${item1.body.id}/approve-amount`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .send({ approved_amount: 80000 })
      .expect(400);
    await request(app.getHttpServer())
      .patch(`/api/v1/reimbursements/${claimId}/items/${item1.body.id}/approve-amount`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .send({ approved_amount: 120000, approval_remark: 'Invalid higher' })
      .expect(400);
    await request(app.getHttpServer())
      .patch(`/api/v1/reimbursements/${claimId}/items/${item1.body.id}/approve-amount`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .send({ approved_amount: 80000, approval_remark: 'Cap applied' })
      .expect(200);

    // Manager approves -> MANAGER_APPROVED
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .send({ comment: 'OK manager' })
      .expect(200);

    // Admin approves -> APPROVED (totalApproved = 130000, originalAmount still 100000!)
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${approvalId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ comment: 'OK admin' })
      .expect(200);

    const detail = await request(app.getHttpServer())
      .get(`/api/v1/reimbursements/${claimId}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(detail.body.status).toBe(ReimbursementStatus.APPROVED);
    expect(detail.body.totalOriginal).toBe(150000);
    expect(detail.body.totalApproved).toBe(130000);
    expect(detail.body.paymentRoute).toBe('unpaid'); // NEVER 'manual' before PAID!

    // Employee & Manager get 403 on mark-paid and reports
    await request(app.getHttpServer())
      .post(`/api/v1/reimbursements/${claimId}/mark-paid`)
      .set('Authorization', `Bearer ${empToken}`)
      .send({ payment_ref: 'BAD' })
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/reports/reimbursements/by-category?from=2026-01-01&to=2027-12-31')
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(403);

    // Concurrent double mark-paid -> exactly one 200 and one 409!
    const [p1, p2] = await Promise.all([
      request(app.getHttpServer())
        .post(`/api/v1/reimbursements/${claimId}/mark-paid`)
        .set('Authorization', `Bearer ${hrToken}`)
        .send({ payment_ref: 'UTR-P5-001' }),
      request(app.getHttpServer())
        .post(`/api/v1/reimbursements/${claimId}/mark-paid`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ payment_ref: 'UTR-P5-DUP' }),
    ]);
    expect([p1.status, p2.status].sort()).toEqual([200, 409]);

    // PAID claim is immutable -> cancel rejected 409
    await request(app.getHttpServer())
      .post(`/api/v1/reimbursements/${claimId}/cancel`)
      .set('Authorization', `Bearer ${empToken}`)
      .expect(409);

    // Reports reconcile exact paise & exclude DRAFT/REJECTED/CANCELLED
    const cat = await request(app.getHttpServer())
      .get(`/api/v1/reports/reimbursements/by-category?from=2026-01-01&to=2027-12-31&user_id=${empUser.id}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(cat.body.totals.originalPaise).toBe(150000);
    expect(cat.body.totals.approvedPaise).toBe(130000);

    const avp = await request(app.getHttpServer())
      .get(`/api/v1/reports/reimbursements/approved-vs-paid?from=2026-01-01&to=2027-12-31&user_id=${empUser.id}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(avp.body.summary.manualPaidPaise).toBe(130000);
    expect(avp.body.summary.payrollPaidPaise).toBe(0);
    expect(avp.body.summary.approvedUnpaidPaise).toBe(0);

    // CSV neutralises formula (=Formula Emp -> '=Formula Emp)
    const csv = await request(app.getHttpServer())
      .get(`/api/v1/reports/reimbursements/approved-vs-paid?from=2026-01-01&to=2027-12-31&user_id=${empUser.id}&format=csv`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(csv.text).toContain("'=Formula Emp");
  });

  it('skips MANAGER step when requester has no manager and blocks manual mark-paid when attached to payroll', async () => {
    const bill = await uploadBill(nomgrToken, 'nomgr.png');
    const draft = await request(app.getHttpServer())
      .post('/api/v1/reimbursements')
      .set('Authorization', `Bearer ${nomgrToken}`)
      .send({ from_date: '2026-12-01', to_date: '2026-12-05' })
      .expect(201);
    const claimId = draft.body.id as string;
    await request(app.getHttpServer())
      .post(`/api/v1/reimbursements/${claimId}/items`)
      .set('Authorization', `Bearer ${nomgrToken}`)
      .send({
        expense_date: '2026-12-02',
        category: 'Fuel',
        description: 'Petrol',
        original_amount: 40000,
        bill_file_id: bill,
      })
      .expect(201);

    // Submit skips MANAGER -> firstActiveRole is ADMIN!
    const sub = await request(app.getHttpServer())
      .post(`/api/v1/reimbursements/${claimId}/submit`)
      .set('Authorization', `Bearer ${nomgrToken}`)
      .expect(200);
    expect(sub.body.firstActiveRole).toBe('ADMIN');

    // Admin approves directly -> SUBMITTED -> APPROVED
    await request(app.getHttpServer())
      .post(`/api/v1/approvals/${sub.body.approvalId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ comment: 'Skipped manager approved' })
      .expect(200);

    // Attach to a dummy payroll_item -> manual mark-paid MUST return 409!
    const pr = await prisma.payrollRun.upsert({
      where: { year_month: { year: 2029, month: 1 } },
      create: {
        year: 2029,
        month: 1,
        status: PayrollRunStatus.DRAFT,
        calendarDays: 31,
        createdBy: adminId,
      },
      update: {},
    });
    payrollRunId = pr.id;
    const pi = await prisma.payrollItem.create({
      data: {
        runId: pr.id,
        userId: (await prisma.user.findUniqueOrThrow({ where: { employeeCode: createdCodes[3] } })).id,
        paidDays: 31,
        lopDays: 0,
        salarySnapshot: {},
        earnings: {},
        deductions: {},
        gross: 0n,
        totalDeductions: 0n,
        netPay: 0n,
      },
    });
    payrollItemId = pi.id;
    await prisma.reimbursementClaim.update({
      where: { id: claimId },
      data: { payrollItemId: pi.id },
    });

    await request(app.getHttpServer())
      .post(`/api/v1/reimbursements/${claimId}/mark-paid`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ payment_ref: 'SHOULD-FAIL' })
      .expect(409);

    // Bulk mark-paid with a payroll-attached claim also rolls back with 409
    await request(app.getHttpServer())
      .post('/api/v1/reimbursements/mark-paid-bulk')
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ claim_ids: [claimId], payment_ref: 'BULK-FAIL' })
      .expect(409);
  });
});
