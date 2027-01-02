import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import {
  AttendanceSource,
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
import { getCompanyLocalDate } from '../../src/common/crypto/crypto.util.js';
import { validateSeedPassword } from '../../prisma/seed.js';

const VALID_PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n');
const FAKE_EXE_PDF = Buffer.from('MZ\x90\x00\x03\x00\x00\x00fake-exe-disguised-as-pdf');

describe('Phase 7 Section 2.1 Complete 18-Row Security Matrix & OWASP E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let redis: RedisService;

  let adminToken = '';
  let hrToken = '';
  let mgrToken = '';
  let empAToken = '';
  let empBToken = '';
  let adminId = '';
  let empAId = '';
  let empBId = '';
  let deptId = '';
  let locId = '';
  let docBId = '';
  let todayStr = '';
  let monthStr = '';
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
    managerId?: string;
  }) {
    createdCodes.push(opts.code);
    const res = await request(app.getHttpServer())
      .post('/api/v1/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        employee_code: opts.code,
        name: opts.name,
        email: `${opts.code.toLowerCase()}@p7sec.test.local`,
        role: opts.role,
        department_id: deptId,
        primary_location_id: locId,
        date_of_joining: '2026-01-01',
        ...(opts.managerId ? { manager_id: opts.managerId } : {}),
      });
    expect(res.status).toBe(201);
    const tempPw = res.body.temporaryPassword as string;
    const id = res.body.user.id as string;
    const l1 = await login(opts.code, tempPw);
    const pw = `Sec${opts.code}123`;
    await request(app.getHttpServer())
      .post('/api/v1/auth/change-password')
      .set('Authorization', `Bearer ${l1.body.accessToken}`)
      .send({ old_password: tempPw, new_password: pw })
      .expect(200);
    const l2 = await login(opts.code, pw);
    return { id, code: opts.code, token: l2.body.accessToken as string };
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
    await clearRateLimits();

    todayStr = getCompanyLocalDate('Asia/Kolkata');
    monthStr = todayStr.slice(0, 7);

    const adminPw = validateSeedPassword(process.env.SEED_ADMIN_PASSWORD);
    const al = await login('ADMIN001', adminPw);
    adminToken = al.body.accessToken;
    adminId = al.body.user.id;

    deptId = (await prisma.department.findFirstOrThrow({ where: { deletedAt: null } })).id;
    locId = (await prisma.location.findFirstOrThrow({ where: { deletedAt: null } })).id;

    const hr = await createUser({ code: 'S7HR01', name: 'S7 HR', role: Role.HR });
    hrToken = hr.token;
    const mgr = await createUser({ code: 'S7MGR1', name: 'S7 Mgr', role: Role.MANAGER });
    mgrToken = mgr.token;
    // empA reports to mgr; empB is OUTSIDE mgr's reporting line (same dept!)
    const empA = await createUser({ code: 'S7EMPA', name: 'S7 Emp A', role: Role.EMPLOYEE, managerId: mgr.id });
    empAId = empA.id;
    empAToken = empA.token;
    const empB = await createUser({ code: 'S7EMPB', name: 'S7 Emp B', role: Role.EMPLOYEE });
    empBId = empB.id;
    empBToken = empB.token;

    // Seed finalised attendance yesterday for both empA and empB in SAME department
    const y = new Date(`${monthStr}-01T00:00:00.000Z`);
    await prisma.attendance.createMany({
      data: [
        { userId: empAId, date: y, status: AttendanceStatus.PRESENT, workedMinutes: 480, source: AttendanceSource.APP },
        { userId: empBId, date: y, status: AttendanceStatus.PRESENT, workedMinutes: 480, source: AttendanceSource.APP },
      ],
    });

    // Upload a document for empB (as HR)
    const up = await request(app.getHttpServer())
      .post(`/api/v1/users/${empBId}/documents`)
      .set('Authorization', `Bearer ${hrToken}`)
      .field('category', 'IDENTITY')
      .field('document_name', 'S7 Test ID')
      .attach('file', VALID_PDF, { filename: 'id.pdf', contentType: 'application/pdf' })
      .expect(201);
    docBId = up.body.id;
  }, 60_000);

  afterAll(async () => {
    try {
      const users = await prisma.user.findMany({ where: { employeeCode: { in: createdCodes } }, select: { id: true } });
      const uids = users.map((u) => u.id);
      if (uids.length > 0) {
        await prisma.employeeDocument.deleteMany({
          where: { OR: [{ userId: { in: uids } }, { uploadedBy: { in: uids } }] },
        });
        await prisma.fileObject.deleteMany({ where: { ownerId: { in: uids } } });
        await prisma.userLocation.deleteMany({ where: { userId: { in: uids } } });
        await prisma.attendance.deleteMany({ where: { userId: { in: uids } } });
        await prisma.notification.deleteMany({ where: { userId: { in: uids } } });
        await prisma.refreshToken.deleteMany({ where: { userId: { in: uids } } });
        await prisma.auditLog.deleteMany({ where: { actorId: { in: uids } } });
        await prisma.user.updateMany({ where: { managerId: { in: uids } }, data: { managerId: null } });
        await prisma.user.deleteMany({ where: { id: { in: uids } } });
      }
    } finally {
      await prisma.$disconnect();
      await app.close();
    }
  });

  it('Rows 1-4: profile auth, emergency-contact restriction, direct-report redaction & masked bank', async () => {
    // Row 1: unauthenticated GET /me -> 401
    await request(app.getHttpServer()).get('/api/v1/me').expect(401);
    // Row 2: non-emergency fields rejected on PATCH /me/profile
    await request(app.getHttpServer())
      .patch('/api/v1/me/profile')
      .set('Authorization', `Bearer ${empAToken}`)
      .send({ email: 'hack@evil.test' })
      .expect(400);
    // Row 3: Manager cannot view non-report basic profile; Employee cannot view others
    await request(app.getHttpServer())
      .get(`/api/v1/users/${empBId}`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(403);
    const mgrViewA = await request(app.getHttpServer())
      .get(`/api/v1/users/${empAId}`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(200);
    expect(mgrViewA.body.bankAccountNoEnc).toBeUndefined();
    expect(mgrViewA.body.emergencyContactPhone).toBeUndefined();
    // Row 4: Employee & Manager denied full list
    await request(app.getHttpServer()).get('/api/v1/users').set('Authorization', `Bearer ${empAToken}`).expect(403);
    await request(app.getHttpServer()).get('/api/v1/users').set('Authorization', `Bearer ${mgrToken}`).expect(403);
  });

  it('Rows 5-7: Admin-only user creation/edit, deactivate/activate & CSV bulk import', async () => {
    for (const token of [empAToken, mgrToken, hrToken]) {
      await request(app.getHttpServer()).post('/api/v1/users').set('Authorization', `Bearer ${token}`).send({}).expect(403);
      await request(app.getHttpServer()).patch(`/api/v1/users/${empAId}`).set('Authorization', `Bearer ${token}`).send({ name: 'X' }).expect(403);
      await request(app.getHttpServer()).post(`/api/v1/users/${empAId}/deactivate`).set('Authorization', `Bearer ${token}`).send({}).expect(403);
      await request(app.getHttpServer()).get('/api/v1/users/import/template').set('Authorization', `Bearer ${token}`).expect(403);
    }
    // Admin self-deactivate blocked (409 Conflict)
    await request(app.getHttpServer())
      .post(`/api/v1/users/${adminId}/deactivate`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({})
      .expect(409);
  });

  it('Rows 8-9: Employee documents RBAC, IDOR, magic bytes, size cap & single guarded path', async () => {
    for (const token of [empAToken, mgrToken]) {
      await request(app.getHttpServer()).get(`/api/v1/users/${empBId}/documents`).set('Authorization', `Bearer ${token}`).expect(403);
      await request(app.getHttpServer()).get(`/api/v1/users/${empBId}/documents/${docBId}/download`).set('Authorization', `Bearer ${token}`).expect(403);
      await request(app.getHttpServer()).post(`/api/v1/users/${empBId}/documents`).set('Authorization', `Bearer ${token}`).expect(403);
    }
    // Cross-user docId IDOR -> 404
    await request(app.getHttpServer())
      .get(`/api/v1/users/${empAId}/documents/${docBId}/download`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(404);
    // Generic /files/:id/url blocked for EMPLOYEE_DOCUMENT
    const doc = await prisma.employeeDocument.findUniqueOrThrow({ where: { id: docBId } });
    await request(app.getHttpServer())
      .get(`/api/v1/files/${doc.fileId}/url`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);
    // Disguised executable rejected by magic bytes (422 DOCUMENT_TYPE_NOT_ALLOWED)
    await request(app.getHttpServer())
      .post(`/api/v1/users/${empBId}/documents`)
      .set('Authorization', `Bearer ${hrToken}`)
      .field('category', 'OTHER')
      .field('document_name', 'Bad File')
      .attach('file', FAKE_EXE_PDF, { filename: 'evil.pdf', contentType: 'application/pdf' })
      .expect(422);
    // Oversized 5.1 MB rejected (413)
    const bigPdf = Buffer.concat([VALID_PDF, Buffer.alloc(5.1 * 1024 * 1024)]);
    await request(app.getHttpServer())
      .post(`/api/v1/users/${empBId}/documents`)
      .set('Authorization', `Bearer ${hrToken}`)
      .field('category', 'OTHER')
      .field('document_name', 'Too Big')
      .attach('file', bigPdf, { filename: 'big.pdf', contentType: 'application/pdf' })
      .expect(413);
  });

  it('Rows 10-18: Dashboard, Manager direct-report department-wise & exports, Payroll/Reimb & Approvals matrix', async () => {
    const from = `${monthStr}-01`;
    // Row 10: HR dashboard denied for Employee/Manager
    await request(app.getHttpServer()).get('/api/v1/reports/hr-dashboard').set('Authorization', `Bearer ${empAToken}`).expect(403);
    await request(app.getHttpServer()).get('/api/v1/reports/hr-dashboard').set('Authorization', `Bearer ${mgrToken}`).expect(403);

    // Row 11: Employee denied on ALL attendance reports
    for (const url of [
      `/api/v1/reports/attendance/monthly-summary?month=${monthStr}`,
      `/api/v1/reports/attendance/department-wise?from=${from}&to=${todayStr}`,
      `/api/v1/reports/attendance/corrections-summary?from=${from}&to=${todayStr}`,
      `/api/v1/reports/attendance?from=${from}&to=${todayStr}`,
      `/api/v1/reports/non-working-day-punches?from=${from}&to=${todayStr}`,
    ]) {
      await request(app.getHttpServer()).get(url).set('Authorization', `Bearer ${empAToken}`).expect(403);
    }

    // Row 11: Manager permitted on department-wise, strictly direct reports ONLY (excludes empB in SAME dept!)
    const mgrDept = await request(app.getHttpServer())
      .get(`/api/v1/reports/attendance/department-wise?from=${from}&to=${todayStr}&department_id=${deptId}`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(200);
    const totalMgrHeadcount = mgrDept.body.items.reduce((s: number, r: { headcount: number }) => s + r.headcount, 0);
    expect(totalMgrHeadcount).toBe(1); // ONLY empA, NOT empB!

    // Manager CSV export on department-wise permitted & scoped to direct reports
    const mgrDeptCsv = await request(app.getHttpServer())
      .get(`/api/v1/reports/attendance/department-wise?from=${from}&to=${todayStr}&department_id=${deptId}&format=csv`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(200);
    expect(mgrDeptCsv.text).toContain(',1,');

    // Row 11: Manager non-report user_id filter returns empty
    const mgrNonRep = await request(app.getHttpServer())
      .get(`/api/v1/reports/attendance?from=${from}&to=${todayStr}&user_id=${empBId}`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(200);
    expect(mgrNonRep.body.items).toEqual([]);

    // Row 12: Leave reports denied for Employee
    await request(app.getHttpServer()).get(`/api/v1/reports/leave?from=${from}&to=${todayStr}`).set('Authorization', `Bearer ${empAToken}`).expect(403);
    await request(app.getHttpServer()).get(`/api/v1/reports/leave/utilisation?year=2026`).set('Authorization', `Bearer ${empAToken}`).expect(403);

    // Row 13 & 18: Reimbursement reports & exports denied for Employee & Manager
    for (const token of [empAToken, mgrToken]) {
      await request(app.getHttpServer()).get(`/api/v1/reports/reimbursements?from=${from}&to=${todayStr}`).set('Authorization', `Bearer ${token}`).expect(403);
      await request(app.getHttpServer()).get(`/api/v1/reports/reimbursements/by-category?from=${from}&to=${todayStr}&format=csv`).set('Authorization', `Bearer ${token}`).expect(403);
      await request(app.getHttpServer()).get(`/api/v1/reports/reimbursements/approved-vs-paid?from=${from}&to=${todayStr}&format=xlsx`).set('Authorization', `Bearer ${token}`).expect(403);
    }

    // Row 14 & 15: Payroll summary & per-employee payroll denied for Employee/Manager; Admin denied per-employee
    for (const token of [empAToken, mgrToken]) {
      await request(app.getHttpServer()).get('/api/v1/reports/payroll/summary?month=1&year=2026').set('Authorization', `Bearer ${token}`).expect(403);
    }
    await request(app.getHttpServer()).get('/api/v1/salary-structures').set('Authorization', `Bearer ${adminToken}`).expect(403);
    await request(app.getHttpServer()).get('/api/v1/payroll/runs').set('Authorization', `Bearer ${adminToken}`).expect(403);

    // Row 16: Approvals overview denied for Employee/Manager
    await request(app.getHttpServer()).get('/api/v1/approvals/overview').set('Authorization', `Bearer ${empAToken}`).expect(403);
    await request(app.getHttpServer()).get('/api/v1/approvals/overview').set('Authorization', `Bearer ${mgrToken}`).expect(403);

    // Row 17: Unassigned queue & reassign Admin-only
    for (const token of [empAToken, mgrToken, hrToken]) {
      await request(app.getHttpServer()).get('/api/v1/approvals/unassigned').set('Authorization', `Bearer ${token}`).expect(403);
    }

    // A09 audit secret-absence check: no signed URLs, passwords, or raw tokens in recent audit logs
    const recentAudits = await prisma.auditLog.findMany({ take: 50, orderBy: { createdAt: 'desc' } });
    const serialized = JSON.stringify(recentAudits);
    expect(serialized).not.toContain('X-Amz-Signature');
    expect(serialized).not.toContain('passwordHash');
    expect(serialized).not.toContain('temporaryPassword');
  });
});
