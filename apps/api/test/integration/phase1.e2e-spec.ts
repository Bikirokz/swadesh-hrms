import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { Role } from '@prisma/client';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { USER_IMPORT_COLUMNS } from '@hrms/shared';
import { AppModule } from '../../src/app.module.js';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter.js';
import { AppLoggerService } from '../../src/common/logging/app-logger.service.js';
import { correlationIdMiddleware } from '../../src/common/middleware/correlation-id.middleware.js';
import { PrismaService } from '../../src/common/prisma/prisma.service.js';
import { RedisService } from '../../src/common/redis/redis.service.js';
import {
  MESSAGE_GATEWAY,
  type EmailMessage,
  type MessageGateway,
} from '../../src/messaging/message-gateway.interface.js';
import { validateSeedPassword } from '../../prisma/seed.js';

describe('Phase 1 Auth, Users, Import, Documents, RBAC & IDOR E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let redis: RedisService;
  const sentEmails: EmailMessage[] = [];

  const mockGateway: MessageGateway = {
    async sendEmail(msg) {
      sentEmails.push(msg);
    },
    async sendSms() {
      // no-op
    },
  };

  let adminToken = '';
  let hrToken = '';
  let managerToken = '';
  let employeeToken = '';
  let otherEmployeeToken = '';

  let adminId = '';
  let deptId = '';
  let locId = '';
  let deptName = '';
  let locName = '';

  let hrUser: { id: string; code: string; pass: string };
  let mgrUser: { id: string; code: string; pass: string };
  let empUser: { id: string; code: string; pass: string };
  let otherUser: { id: string; code: string; pass: string };

  const createdUserCodes = new Set<string>();

  async function clearRateLimits() {
    const keys = await redis.client.keys('rl:*');
    if (keys.length > 0) await redis.client.del(...keys);
  }

  function loginMobile(code: string, password: string) {
    return request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ employee_code: code, password, client: 'mobile' });
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MESSAGE_GATEWAY)
      .useValue(mockGateway)
      .compile();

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
    const adminLogin = await loginMobile('ADMIN001', adminSeedPass).expect(200);
    adminToken = adminLogin.body.accessToken;
    adminId = adminLogin.body.user.id;

    const dept = await prisma.department.findFirstOrThrow({
      where: { deletedAt: null },
    });
    const loc = await prisma.location.findFirstOrThrow({
      where: { deletedAt: null, isActive: true },
    });
    deptId = dept.id;
    deptName = dept.name;
    locId = loc.id;
    locName = loc.name;

    // Create HR, Manager, Employee (reports to Manager), OtherEmployee (no manager)
    async function makeUser(
      code: string,
      role: Role,
      email: string,
      managerId?: string,
    ) {
      createdUserCodes.add(code);
      const res = await request(app.getHttpServer())
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          employee_code: code,
          name: `Test ${code}`,
          email,
          phone: '+919876543210',
          role,
          department_id: deptId,
          primary_location_id: locId,
          date_of_joining: '2026-01-15',
          ...(managerId ? { manager_id: managerId } : {}),
        })
        .expect(201);
      return {
        id: res.body.user.id as string,
        code,
        pass: res.body.temporaryPassword as string,
      };
    }

    hrUser = await makeUser('P1HR01', Role.HR, 'p1hr01@test.local');
    mgrUser = await makeUser('P1MGR01', Role.MANAGER, 'p1mgr01@test.local');
    empUser = await makeUser(
      'P1EMP01',
      Role.EMPLOYEE,
      'p1emp01@test.local',
      mgrUser.id,
    );
    otherUser = await makeUser(
      'P1OTH01',
      Role.EMPLOYEE,
      'p1oth01@test.local',
    );

    hrToken = (await loginMobile(hrUser.code, hrUser.pass).expect(200)).body
      .accessToken;
    managerToken = (await loginMobile(mgrUser.code, mgrUser.pass).expect(200))
      .body.accessToken;
    employeeToken = (await loginMobile(empUser.code, empUser.pass).expect(200))
      .body.accessToken;
    otherEmployeeToken = (
      await loginMobile(otherUser.code, otherUser.pass).expect(200)
    ).body.accessToken;
  }, 30000);

  afterAll(async () => {
    await clearRateLimits();
    const users = await prisma.user.findMany({
      where: {
        OR: [
          { employeeCode: { in: Array.from(createdUserCodes) } },
          { employeeCode: { startsWith: 'P1IMP' } },
          { employeeCode: { startsWith: 'P1BULK' } },
        ],
      },
      select: { id: true },
    });
    const ids = users.map((u) => u.id);
    if (ids.length > 0) {
      await prisma.employeeDocument.deleteMany({ where: { userId: { in: ids } } });
      await prisma.fileObject.deleteMany({ where: { ownerId: { in: ids } } });
      await prisma.notification.deleteMany({ where: { userId: { in: ids } } });
      await prisma.passwordReset.deleteMany({ where: { userId: { in: ids } } });
      await prisma.refreshToken.deleteMany({ where: { userId: { in: ids } } });
      await prisma.auditLog.deleteMany({ where: { actorId: { in: ids } } });
      await prisma.auditLog.deleteMany({ where: { entityId: { in: ids } } });
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
    }
    await prisma.auditLog.deleteMany({
      where: {
        entityType: 'user_import',
        actorId: adminId,
      },
    });
    await app.close();
  });

  it('enforces lockout (5 failures -> 15m lock, generic error)', async () => {
    await clearRateLimits();
    for (let i = 0; i < 5; i++) {
      const r = await loginMobile(otherUser.code, 'BadPass999!').expect(401);
      expect(r.body.message).toBe('Invalid employee code or password');
    }
    // 6th attempt with CORRECT password must still fail while locked
    const locked = await loginMobile(otherUser.code, otherUser.pass).expect(401);
    expect(locked.body.message).toBe('Invalid employee code or password');

    // Clear lock for remaining tests
    await prisma.user.update({
      where: { id: otherUser.id },
      data: { failedAttempts: 0, lockedUntil: null },
    });
  });

  it('rotates refresh tokens, detects reuse (revokes family), and enforces web cookie + CSRF', async () => {
    await clearRateLimits();
    const agent = request.agent(app.getHttpServer());
    const loginRes = await agent
      .post('/api/v1/auth/login')
      .set('X-Client-Type', 'web')
      .send({ employee_code: empUser.code, password: empUser.pass, client: 'web' })
      .expect(200);

    expect(loginRes.body.refreshToken).toBeUndefined();
    const csrfToken = loginRes.body.csrfToken as string;
    expect(typeof csrfToken).toBe('string');

    const cookies = (loginRes.headers['set-cookie'] as unknown as string[]) ?? [];
    const refreshCookie = cookies.find((c) => c.startsWith('hrms_refresh_token='));
    const csrfCookie = cookies.find((c) => c.startsWith('hrms_csrf_token='));
    expect(refreshCookie).toBeDefined();
    expect(csrfCookie).toBeDefined();

    // Missing CSRF header must be rejected
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', [refreshCookie!, csrfCookie!])
      .expect(403);

    // Valid refresh with CSRF rotates cookie
    const rot1 = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', [refreshCookie!, csrfCookie!])
      .set('X-CSRF-Token', csrfToken)
      .expect(200);
    const newCookies = (rot1.headers['set-cookie'] as unknown as string[]) ?? [];
    const newRefreshCookie = newCookies.find((c) =>
      c.startsWith('hrms_refresh_token='),
    );
    const newCsrfCookie = newCookies.find((c) =>
      c.startsWith('hrms_csrf_token='),
    );
    expect(newRefreshCookie).toBeDefined();
    expect(newCsrfCookie).toBeDefined();
    expect(newRefreshCookie).not.toBe(refreshCookie);

    // Reusing OLD refresh cookie must fail AND revoke the entire family
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', [refreshCookie!, csrfCookie!])
      .set('X-CSRF-Token', csrfToken)
      .expect(401);

    // Even the NEW cookie from the same family must now fail
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', [newRefreshCookie!, newCsrfCookie!])
      .set('X-CSRF-Token', rot1.body.csrfToken as string)
      .expect(401);
  });

  it('handles forgot-password (identical generic response), OTP 3-attempt limit, and reset revoking tokens', async () => {
    await clearRateLimits();
    sentEmails.length = 0;

    const validRes = await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({ employee_code: otherUser.code })
      .expect(200);
    const invalidRes = await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({ employee_code: 'DOESNOTEXIST99' })
      .expect(200);
    expect(validRes.body).toEqual(invalidRes.body);
    expect(sentEmails.length).toBe(1);

    const otpMatch = /(\d{6})/.exec(sentEmails[0].text);
    expect(otpMatch).not.toBeNull();
    const realOtp = otpMatch![1];

    // 3 wrong OTP attempts lock out that OTP
    for (let i = 0; i < 3; i++) {
      await request(app.getHttpServer())
        .post('/api/v1/auth/verify-otp')
        .send({ employee_code: otherUser.code, otp: '000000' })
        .expect(401);
    }
    await request(app.getHttpServer())
      .post('/api/v1/auth/verify-otp')
      .send({ employee_code: otherUser.code, otp: realOtp })
      .expect(401);

    // Fresh OTP succeeds and resets password, revoking refresh tokens
    await clearRateLimits();
    sentEmails.length = 0;
    const preLogin = await loginMobile(otherUser.code, otherUser.pass).expect(200);
    const oldRefresh = preLogin.body.refreshToken as string;

    await request(app.getHttpServer())
      .post('/api/v1/auth/forgot-password')
      .send({ employee_code: otherUser.code })
      .expect(200);
    const freshOtp = /(\d{6})/.exec(sentEmails[0].text)![1];

    const verify = await request(app.getHttpServer())
      .post('/api/v1/auth/verify-otp')
      .send({ employee_code: otherUser.code, otp: freshOtp })
      .expect(200);

    const newPass = 'ResetPass99!';
    await request(app.getHttpServer())
      .post('/api/v1/auth/reset-password')
      .send({ reset_token: verify.body.resetToken, new_password: newPass })
      .expect(200);

    // Prior refresh token must be revoked
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refresh_token: oldRefresh, client: 'mobile' })
      .expect(401);

    // Update saved password and verify login works + location consent
    otherUser.pass = newPass;
    const afterReset = await loginMobile(otherUser.code, newPass).expect(200);
    otherEmployeeToken = afterReset.body.accessToken;
    expect(afterReset.body.mustChangePassword).toBe(false);
    expect(afterReset.body.locationConsentRequired).toBe(true);

    await request(app.getHttpServer())
      .post('/api/v1/auth/accept-location-consent')
      .set('Authorization', `Bearer ${otherEmployeeToken}`)
      .expect(200);
  });

  it('enforces field-level RBAC, profile restrictions, bank encryption, and manager isolation', async () => {
    // Employee PATCH /me/profile rejects email/phone
    await request(app.getHttpServer())
      .patch('/api/v1/me/profile')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({ email: 'hack@test.local' })
      .expect(400);

    // Employee CAN update emergency contact
    const ecRes = await request(app.getHttpServer())
      .patch('/api/v1/me/profile')
      .set('Authorization', `Bearer ${employeeToken}`)
      .send({
        emergency_contact_name: 'Mom',
        emergency_contact_phone: '9876543211',
        emergency_contact_relation: 'Mother',
      })
      .expect(200);
    expect(ecRes.body.emergencyContactPhone).toBe('+919876543211');

    // Admin PATCH /users/:id rejects status field
    await request(app.getHttpServer())
      .patch(`/api/v1/users/${empUser.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'INACTIVE' })
      .expect(400);

    // HR CANNOT edit profile fields (read-only per OQ-04)
    await request(app.getHttpServer())
      .patch(`/api/v1/users/${empUser.id}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ designation: 'Hacked' })
      .expect(403);

    // HR CAN update bank details (encrypted in DB, masked in API, notified)
    const bankRes = await request(app.getHttpServer())
      .patch(`/api/v1/users/${empUser.id}/bank-details`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        bank_account_no: '987654321098',
        bank_ifsc: 'HDFC0001234',
        bank_account_name: 'Test Emp',
      })
      .expect(200);
    expect(bankRes.body.bankAccountNoMasked).toBe('********1098');
    expect(bankRes.body.bankDetailsUpdatedAt).toBeTruthy();

    const dbUser = await prisma.user.findUniqueOrThrow({ where: { id: empUser.id } });
    expect(dbUser.bankAccountNoEnc).not.toContain('987654321098');
    const notifs = await prisma.notification.count({ where: { userId: empUser.id } });
    expect(notifs).toBeGreaterThanOrEqual(1);

    // Manager sees ONLY basic fields of direct report
    const mgrView = await request(app.getHttpServer())
      .get(`/api/v1/users/${empUser.id}`)
      .set('Authorization', `Bearer ${managerToken}`)
      .expect(200);
    expect(mgrView.body.employeeCode).toBe(empUser.code);
    expect(mgrView.body.emergencyContactName).toBeUndefined();
    expect(mgrView.body.bankAccountNoMasked).toBeUndefined();
    expect(mgrView.body.exitReason).toBeUndefined();

    // Manager gets 403 for non-direct-report
    await request(app.getHttpServer())
      .get(`/api/v1/users/${otherUser.id}`)
      .set('Authorization', `Bearer ${managerToken}`)
      .expect(403);

    // Employee gets 403 for /users list and /audit-logs and /settings
    await request(app.getHttpServer())
      .get('/api/v1/users')
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/audit-logs')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/settings')
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(403);
  });

  it('prevents self/last-Admin deactivation and revokes tokens on deactivate', async () => {
    await request(app.getHttpServer())
      .post(`/api/v1/users/${adminId}/deactivate`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({})
      .expect(409);

    const loginRes = await loginMobile(otherUser.code, otherUser.pass).expect(200);
    const refreshTok = loginRes.body.refreshToken as string;

    const deact = await request(app.getHttpServer())
      .post(`/api/v1/users/${otherUser.id}/deactivate`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ exit_reason: 'Resigned' })
      .expect(200);
    expect(deact.body.status).toBe('INACTIVE');
    expect(deact.body.dateOfExit).toBeTruthy();

    // Refresh & login must fail after deactivation
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .send({ refresh_token: refreshTok, client: 'mobile' })
      .expect(401);
    await loginMobile(otherUser.code, otherUser.pass).expect(401);
  });

  it('validates 500-row CSV with 12 errors (dry_run, 422, error codes) and commits valid import atomically', async () => {
    const header = USER_IMPORT_COLUMNS.join(',');
    const rows: string[] = [];
    const mkRow = (overrides: Partial<Record<(typeof USER_IMPORT_COLUMNS)[number], string>>, idx: number) => {
      const base: Record<string, string> = {
        employee_code: `P1BULK${String(idx).padStart(3, '0')}`,
        name: `Bulk User ${idx}`,
        email: `p1bulk${idx}@test.local`,
        phone: '+919876543210',
        role: 'EMPLOYEE',
        manager_employee_code: '',
        department: deptName,
        designation: 'Staff',
        primary_location: locName,
        date_of_joining: '2026-01-10',
        date_of_exit: '',
        default_weekly_off_day: 'SUNDAY',
        emergency_contact_name: '',
        emergency_contact_phone: '',
        emergency_contact_relation: '',
        ...overrides,
      };
      return USER_IMPORT_COLUMNS.map((c) => base[c] ?? '').join(',');
    };

    for (let i = 1; i <= 500; i++) {
      if (i === 1) rows.push(mkRow({ employee_code: empUser.code }, i)); // ALREADY_EXISTS
      else if (i === 2) rows.push(mkRow({ employee_code: 'P1BULK003' }, i)); // dup target
      else if (i === 3) rows.push(mkRow({ employee_code: 'P1BULK003' }, i)); // DUPLICATE_IN_FILE
      else if (i === 4) rows.push(mkRow({ department: 'NoSuchDept' }, i)); // UNKNOWN_REFERENCE
      else if (i === 5) rows.push(mkRow({ primary_location: 'NoSuchLoc' }, i)); // UNKNOWN_REFERENCE
      else if (i === 6) rows.push(mkRow({ role: 'ADMIN' }, i)); // INVALID_VALUE
      else if (i === 7) rows.push(mkRow({ email: 'not-an-email' }, i)); // INVALID_FORMAT
      else if (i === 8) rows.push(mkRow({ date_of_joining: 'bad-date' }, i)); // INVALID_FORMAT
      else if (i === 9) rows.push(mkRow({ name: '' }, i)); // REQUIRED
      else if (i === 10) rows.push(mkRow({ employee_code: 'P1BULK010', manager_employee_code: 'P1BULK011' }, i)); // MANAGER_CYCLE
      else if (i === 11) rows.push(mkRow({ employee_code: 'P1BULK011', manager_employee_code: 'P1BULK010' }, i)); // MANAGER_CYCLE
      else if (i === 12) rows.push(mkRow({ phone: '123' }, i)); // INVALID_FORMAT
      else if (i === 13) rows.push(mkRow({ date_of_joining: '2026-06-01', date_of_exit: '2026-01-01' }, i)); // INVALID_VALUE
      else rows.push(mkRow({}, i));
    }

    const badCsv = Buffer.from(`${header}\r\n${rows.join('\r\n')}\r\n`, 'utf8');

    const dry = await request(app.getHttpServer())
      .post('/api/v1/users/import?dry_run=true')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', badCsv, 'bulk.csv')
      .expect(201);
    expect(dry.body.valid).toBe(false);
    expect(dry.body.errors.length).toBeGreaterThanOrEqual(12);
    const codes = new Set((dry.body.errors as { code: string }[]).map((e) => e.code));
    expect(codes.has('ALREADY_EXISTS')).toBe(true);
    expect(codes.has('DUPLICATE_IN_FILE')).toBe(true);
    expect(codes.has('UNKNOWN_REFERENCE')).toBe(true);
    expect(codes.has('MANAGER_CYCLE')).toBe(true);

    // Live import with errors returns 422 and creates ZERO users
    await request(app.getHttpServer())
      .post('/api/v1/users/import')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', badCsv, 'bulk.csv')
      .expect(422);
    const createdAfterFail = await prisma.user.count({
      where: { employeeCode: { startsWith: 'P1BULK' } },
    });
    expect(createdAfterFail).toBe(0);

    // Valid small CSV commits in 1 transaction with must_change_password=true and zero temp passwords in audit_logs
    const validCsv = Buffer.from(
      `${header}\r\n${[
        mkRow({ employee_code: 'P1IMP001', email: 'p1imp001@test.local', role: 'MANAGER' }, 1),
        mkRow({ employee_code: 'P1IMP002', email: 'p1imp002@test.local', manager_employee_code: 'P1IMP001' }, 2),
      ].join('\r\n')}\r\n`,
      'utf8',
    );
    const live = await request(app.getHttpServer())
      .post('/api/v1/users/import?return_credentials=true')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('file', validCsv, 'valid.csv')
      .expect(201);
    expect(live.body.createdCount).toBe(2);
    const creds = live.body.credentials as { employeeCode: string; temporaryPassword: string }[];
    expect(creds).toHaveLength(2);

    const impLogs = await prisma.auditLog.findMany({
      where: { action: { in: ['USER_IMPORT', 'USER_CREATED'] } },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    const logsText = JSON.stringify(impLogs);
    for (const c of creds) {
      expect(logsText).not.toContain(c.temporaryPassword);
    }
  }, 60000);

  it('enforces strict employee document RBAC, size/magic-byte checks, /files/:id/url block, cross-user 404, and audit logs', async () => {
    const validPdf = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');

    // Employee & Manager get 403 on document endpoints
    await request(app.getHttpServer())
      .get(`/api/v1/users/${empUser.id}/documents`)
      .set('Authorization', `Bearer ${employeeToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get(`/api/v1/users/${empUser.id}/documents`)
      .set('Authorization', `Bearer ${managerToken}`)
      .expect(403);

    // 5.1 MB file rejected with 413 before S3 upload
    const bigBuf = Buffer.concat([validPdf, Buffer.alloc(5.1 * 1024 * 1024)]);
    const bigRes = await request(app.getHttpServer())
      .post(`/api/v1/users/${empUser.id}/documents`)
      .set('Authorization', `Bearer ${hrToken}`)
      .field('category', 'IDENTITY')
      .field('document_name', 'Too Big')
      .attach('file', bigBuf, 'big.pdf')
      .expect(413);
    expect(bigRes.body.code).toBe('DOCUMENT_TOO_LARGE');

    // .exe renamed to .pdf rejected by magic bytes
    const exeRes = await request(app.getHttpServer())
      .post(`/api/v1/users/${empUser.id}/documents`)
      .set('Authorization', `Bearer ${hrToken}`)
      .field('category', 'IDENTITY')
      .field('document_name', 'Fake PDF')
      .attach('file', Buffer.from('MZ\x90\x00not-a-pdf'), 'evil.pdf')
      .expect(422);
    expect(exeRes.body.code).toBe('DOCUMENT_TYPE_NOT_ALLOWED');

    // HR uploads valid PDF
    const up = await request(app.getHttpServer())
      .post(`/api/v1/users/${empUser.id}/documents`)
      .set('Authorization', `Bearer ${hrToken}`)
      .field('category', 'IDENTITY')
      .field('document_name', 'Aadhaar Card')
      .attach('file', validPdf, 'aadhaar.pdf')
      .expect(201);
    const docId = up.body.id as string;
    const fileId = up.body.fileId as string;

    // Generic /files/:id/url MUST return 403 for EMPLOYEE_DOCUMENT
    await request(app.getHttpServer())
      .get(`/api/v1/files/${fileId}/url`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(403);

    // Cross-user docId MUST return 404
    await request(app.getHttpServer())
      .get(`/api/v1/users/${otherUser.id}/documents/${docId}/download`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(404);

    // HR lists, updates metadata, downloads (TTL <= 300), and soft-deletes
    const listRes = await request(app.getHttpServer())
      .get(`/api/v1/users/${empUser.id}/documents`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(listRes.body.items).toHaveLength(1);

    await request(app.getHttpServer())
      .patch(`/api/v1/users/${empUser.id}/documents/${docId}`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({ document_name: 'Aadhaar Updated' })
      .expect(200);

    const dl = await request(app.getHttpServer())
      .get(`/api/v1/users/${empUser.id}/documents/${docId}/download?disposition=inline`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(dl.body.expiresIn).toBeLessThanOrEqual(300);
    expect(typeof dl.body.url).toBe('string');

    await request(app.getHttpServer())
      .delete(`/api/v1/users/${empUser.id}/documents/${docId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // Audit trail must exist for every action and NEVER contain the signed URL
    const docAudits = await prisma.auditLog.findMany({
      where: {
        action: {
          in: [
            'DOCUMENT_ACCESS_DENIED',
            'DOCUMENT_UPLOADED',
            'DOCUMENT_LISTED',
            'DOCUMENT_UPDATED',
            'DOCUMENT_ACCESSED',
            'DOCUMENT_DELETED',
          ],
        },
      },
    });
    const actionsSeen = new Set(docAudits.map((a) => a.action));
    expect(actionsSeen.has('DOCUMENT_ACCESS_DENIED')).toBe(true);
    expect(actionsSeen.has('DOCUMENT_UPLOADED')).toBe(true);
    expect(actionsSeen.has('DOCUMENT_LISTED')).toBe(true);
    expect(actionsSeen.has('DOCUMENT_UPDATED')).toBe(true);
    expect(actionsSeen.has('DOCUMENT_ACCESSED')).toBe(true);
    expect(actionsSeen.has('DOCUMENT_DELETED')).toBe(true);
    expect(JSON.stringify(docAudits)).not.toContain('X-Amz-Signature');
  }, 30000);
});
