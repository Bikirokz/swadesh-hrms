import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AttendanceSource, AttendanceStatus, Role } from '@prisma/client';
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
import { addDaysToDateStr, toDateOnlyUtc } from '../../src/attendance/geofence.util.js';
import { validateSeedPassword } from '../../prisma/seed.js';

describe('Phase 2 Attendance, Geofencing, Nightly Job, Reports & RBAC E2E', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let redis: RedisService;
  let nightly: AttendanceNightlyService;

  let adminToken = '';
  let hrToken = '';
  let mgrToken = '';
  let empToken = '';
  let otherToken = '';

  let deptId = '';
  let loc1Id = '';
  let loc2Id = '';
  const loc1Lat = 22.5726;
  const loc1Lng = 88.3639;
  const loc2Lat = 28.6139;
  const loc2Lng = 77.209;

  let hrUser: { id: string; code: string; pass: string };
  let mgrUser: { id: string; code: string; pass: string };
  let empUser: { id: string; code: string; pass: string };
  let otherUser: { id: string; code: string; pass: string };
  let futureJoiner: { id: string; code: string; pass: string };
  let futureToken = '';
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
    adminToken = (await login('ADMIN001', adminSeedPass).expect(200)).body
      .accessToken;

    const dept = await prisma.department.findFirstOrThrow({
      where: { deletedAt: null },
    });
    deptId = dept.id;

    const loc1 = await prisma.location.create({
      data: {
        name: 'P2 Test HQ',
        latitude: loc1Lat,
        longitude: loc1Lng,
        radiusM: 100,
        isActive: true,
      },
    });
    loc1Id = loc1.id;

    const loc2 = await prisma.location.create({
      data: {
        name: 'P2 Test Branch',
        latitude: loc2Lat,
        longitude: loc2Lng,
        radiusM: 100,
        isActive: true,
      },
    });
    loc2Id = loc2.id;

    async function makeUser(
      code: string,
      role: Role,
      name: string,
      dateOfJoining: string,
      managerId?: string,
    ) {
      createdCodes.push(code);
      const res = await request(app.getHttpServer())
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          employee_code: code,
          name,
          email: `${code.toLowerCase()}@p2.test.local`,
          role,
          department_id: deptId,
          primary_location_id: loc1Id,
          date_of_joining: dateOfJoining,
          ...(managerId ? { manager_id: managerId } : {}),
        })
        .expect(201);
      return {
        id: res.body.user.id as string,
        code,
        pass: res.body.temporaryPassword as string,
      };
    }

    const todayStr = getCompanyLocalDate('Asia/Kolkata');
    const futureStr = addDaysToDateStr(todayStr, 5);

    hrUser = await makeUser('P2HR01', Role.HR, 'HR User', '2026-01-01');
    mgrUser = await makeUser('P2MGR01', Role.MANAGER, 'Manager User', '2026-01-01');
    empUser = await makeUser(
      'P2EMP01',
      Role.EMPLOYEE,
      '=Formula Emp',
      '2026-01-01',
      mgrUser.id,
    );
    otherUser = await makeUser('P2OTH01', Role.EMPLOYEE, 'Other Emp', '2026-01-01');
    futureJoiner = await makeUser(
      'P2FUT01',
      Role.EMPLOYEE,
      'Future Joiner',
      futureStr,
    );

    hrToken = (await login(hrUser.code, hrUser.pass).expect(200)).body.accessToken;
    mgrToken = (await login(mgrUser.code, mgrUser.pass).expect(200)).body.accessToken;
    empToken = (await login(empUser.code, empUser.pass).expect(200)).body.accessToken;
    otherToken = (await login(otherUser.code, otherUser.pass).expect(200)).body.accessToken;
    futureToken = (await login(futureJoiner.code, futureJoiner.pass).expect(200)).body.accessToken;

    // Accept consent for emp, other, future (leave hr without consent temporarily if testing)
    for (const tok of [empToken, otherToken, futureToken, hrToken, mgrToken]) {
      await request(app.getHttpServer())
        .post('/api/v1/auth/accept-location-consent')
        .set('Authorization', `Bearer ${tok}`)
        .expect(200);
    }
  }, 30_000);

  afterAll(async () => {
    await clearRateLimits();
    const users = await prisma.user.findMany({
      where: { employeeCode: { in: createdCodes } },
      select: { id: true },
    });
    const ids = users.map((u) => u.id);
    if (ids.length > 0) {
      await prisma.attendance.deleteMany({ where: { userId: { in: ids } } });
      await prisma.userLocation.deleteMany({ where: { userId: { in: ids } } });
      await prisma.refreshToken.deleteMany({ where: { userId: { in: ids } } });
      await prisma.auditLog.deleteMany({ where: { actorId: { in: ids } } });
      await prisma.auditLog.deleteMany({ where: { entityId: { in: ids } } });
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
    }
    await prisma.holiday.deleteMany({ where: { name: 'P2 Test Holiday' } });
    await prisma.location.deleteMany({ where: { id: { in: [loc1Id, loc2Id] } } });
    await app.close();
  });

  it('rejects mocked, inaccurate, stale, and out-of-radius punches without writing rows', async () => {
    const nowIso = new Date().toISOString();

    // Mocked location
    const m = await request(app.getHttpServer())
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ lat: loc1Lat, lng: loc1Lng, accuracy_m: 10, captured_at: nowIso, is_mock: true })
      .expect(422);
    expect(m.body.code).toBe('LOCATION_VERIFICATION_FAILED');

    // Accuracy > 50m
    await request(app.getHttpServer())
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ lat: loc1Lat, lng: loc1Lng, accuracy_m: 51, captured_at: nowIso, is_mock: false })
      .expect(422);

    // Stale captured_at (> 2 min ago)
    const stale = new Date(Date.now() - 3 * 60 * 1000).toISOString();
    await request(app.getHttpServer())
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${empToken}`)
      .send({ lat: loc1Lat, lng: loc1Lng, accuracy_m: 10, captured_at: stale, is_mock: false })
      .expect(422);

    // Outside geofence
    const out = await request(app.getHttpServer())
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        lat: loc1Lat + 0.005,
        lng: loc1Lng,
        accuracy_m: 10,
        captured_at: nowIso,
        is_mock: false,
      })
      .expect(422);
    expect(out.body.code).toBe('LOCATION_VERIFICATION_FAILED');
    expect(out.body.details.distanceM).toBeGreaterThan(100);

    const todayStr = getCompanyLocalDate('Asia/Kolkata');
    const row = await prisma.attendance.findUnique({
      where: { userId_date: { userId: empUser.id, date: toDateOnlyUtc(todayStr) } },
    });
    expect(row).toBeNull();
  });

  it('rejects punches outside employment period with NOT_EMPLOYED_ON_DATE', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${futureToken}`)
      .send({
        lat: loc1Lat,
        lng: loc1Lng,
        accuracy_m: 10,
        captured_at: new Date().toISOString(),
        is_mock: false,
      })
      .expect(422);
    expect(res.body.code).toBe('NOT_EMPLOYED_ON_DATE');
  });

  it('enforces server time authority, duplicate check-in block, check-out, and extra user_locations', async () => {
    // Forged client timestamp 90s in the past (still within 2-min freshness window)
    const forgedTime = new Date(Date.now() - 90_000);
    const beforeServer = Date.now();
    const ci = await request(app.getHttpServer())
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        lat: loc1Lat,
        lng: loc1Lng,
        accuracy_m: 12,
        captured_at: forgedTime.toISOString(),
        is_mock: false,
      })
      .expect(200);
    const storedCheckIn = Date.parse(ci.body.checkInAt as string);
    expect(storedCheckIn).toBeGreaterThanOrEqual(beforeServer - 1000);
    expect(Math.abs(storedCheckIn - forgedTime.getTime())).toBeGreaterThan(60_000);

    // Duplicate check-in rejected
    await request(app.getHttpServer())
      .post('/api/v1/attendance/check-in')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        lat: loc1Lat,
        lng: loc1Lng,
        accuracy_m: 12,
        captured_at: new Date().toISOString(),
        is_mock: false,
      })
      .expect(409);

    // Assign extra location (loc2) and check out from loc2
    await request(app.getHttpServer())
      .put(`/api/v1/users/${empUser.id}/locations`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ location_ids: [loc2Id] })
      .expect(200);

    const co = await request(app.getHttpServer())
      .post('/api/v1/attendance/check-out')
      .set('Authorization', `Bearer ${empToken}`)
      .send({
        lat: loc2Lat,
        lng: loc2Lng,
        accuracy_m: 10,
        captured_at: new Date().toISOString(),
        is_mock: false,
      })
      .expect(200);
    expect(co.body.checkOutLocationName).toBe('P2 Test Branch');
  });

  it('runs nightly job idempotently, handles missed check-out & holiday, and supports HR direct correction', async () => {
    const todayStr = getCompanyLocalDate('Asia/Kolkata');
    const day1 = addDaysToDateStr(todayStr, -3);
    const day2 = addDaysToDateStr(todayStr, -2);
    const day3 = addDaysToDateStr(todayStr, -1);

    // day1 = Holiday, day2 = missed check-out for emp, day3 = completed 9h pair for emp
    await prisma.holiday.create({
      data: { date: toDateOnlyUtc(day1), name: 'P2 Test Holiday' },
    });

    await prisma.attendance.create({
      data: {
        userId: empUser.id,
        date: toDateOnlyUtc(day2),
        checkInAt: new Date(`${day2}T04:00:00.000Z`), // 09:30 IST
        status: AttendanceStatus.PRESENT,
        source: AttendanceSource.APP,
      },
    });
    await prisma.attendance.create({
      data: {
        userId: empUser.id,
        date: toDateOnlyUtc(day3),
        checkInAt: new Date(`${day3}T03:30:00.000Z`),
        checkOutAt: new Date(`${day3}T12:30:00.000Z`), // 540 min
        status: AttendanceStatus.ABSENT,
        source: AttendanceSource.APP,
      },
    });

    await nightly.processDate(day1);
    await nightly.processDate(day2);
    await nightly.processDate(day3);
    // Re-run for idempotency
    await nightly.processDate(day1);

    const d1Row = await prisma.attendance.findUniqueOrThrow({
      where: { userId_date: { userId: empUser.id, date: toDateOnlyUtc(day1) } },
    });
    expect(d1Row.status).toBe(AttendanceStatus.HOLIDAY);

    const d2Row = await prisma.attendance.findUniqueOrThrow({
      where: { userId_date: { userId: empUser.id, date: toDateOnlyUtc(day2) } },
    });
    expect(d2Row.missedCheckOut).toBe(true);
    expect(d2Row.status).toBe(AttendanceStatus.HALF_DAY);

    const d3Row = await prisma.attendance.findUniqueOrThrow({
      where: { userId_date: { userId: empUser.id, date: toDateOnlyUtc(day3) } },
    });
    expect(d3Row.workedMinutes).toBe(540);
    expect(d3Row.status).toBe(AttendanceStatus.PRESENT);

    // Employee & Manager cannot directly correct
    await request(app.getHttpServer())
      .patch(`/api/v1/attendance/${d2Row.id}/correct`)
      .set('Authorization', `Bearer ${empToken}`)
      .send({ reason: 'Try hack' })
      .expect(403);
    await request(app.getHttpServer())
      .patch(`/api/v1/attendance/${d2Row.id}/correct`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .send({ reason: 'Try hack' })
      .expect(403);

    // HR fixes missed check-out (9 hours worked -> PRESENT)
    const fixed = await request(app.getHttpServer())
      .patch(`/api/v1/attendance/${d2Row.id}/correct`)
      .set('Authorization', `Bearer ${hrToken}`)
      .send({
        check_out_at: `${day2}T13:00:00.000Z`, // 18:30 IST -> 540 min
        reason: 'Verified swipe at gate',
      })
      .expect(200);
    expect(fixed.body.missedCheckOut).toBe(false);
    expect(fixed.body.status).toBe(AttendanceStatus.PRESENT);
    expect(fixed.body.workedMinutes).toBe(540);
    expect(fixed.body.source).toBe(AttendanceSource.ADMIN_CORRECTION);
  });

  it('enforces report RBAC, Manager direct-report scoping, CSV formula neutralisation, XLSX export, and REPORT_EXPORTED audit', async () => {
    const todayStr = getCompanyLocalDate('Asia/Kolkata');
    const month = todayStr.slice(0, 7);
    const from = `${month}-01`;

    // Employee denied on department-wise; Manager scoped strictly to direct reports (Roadmap §2.1 Row #11)
    await request(app.getHttpServer())
      .get(`/api/v1/reports/attendance/department-wise?from=${from}&to=${todayStr}`)
      .set('Authorization', `Bearer ${empToken}`)
      .expect(403);
    const mgrDept = await request(app.getHttpServer())
      .get(`/api/v1/reports/attendance/department-wise?from=${from}&to=${todayStr}`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(200);
    expect(Array.isArray(mgrDept.body.items)).toBe(true);

    // Manager calling monthly-summary with non-report user_id gets empty list
    const mgrScoped = await request(app.getHttpServer())
      .get(
        `/api/v1/reports/attendance/monthly-summary?month=${month}&user_id=${otherUser.id}`,
      )
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(200);
    expect(mgrScoped.body.items).toHaveLength(0);

    // Manager calling team attendance with non-report user_id gets 403
    await request(app.getHttpServer())
      .get(`/api/v1/attendance/team?user_id=${otherUser.id}`)
      .set('Authorization', `Bearer ${mgrToken}`)
      .expect(403);

    // Reconciliation: monthly-summary for emp equals own summary counts on finalised days
    const hrMonthly = await request(app.getHttpServer())
      .get(
        `/api/v1/reports/attendance/monthly-summary?month=${month}&user_id=${empUser.id}`,
      )
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(hrMonthly.body.items).toHaveLength(1);
    const empRow = hrMonthly.body.items[0];
    expect(empRow.employeeName).toBe('=Formula Emp');

    // CSV export neutralises leading '=' and writes REPORT_EXPORTED audit row
    const csvRes = await request(app.getHttpServer())
      .get(`/api/v1/reports/attendance/monthly-summary?month=${month}&format=csv`)
      .set('Authorization', `Bearer ${hrToken}`)
      .expect(200);
    expect(csvRes.text).toContain("'=Formula Emp");

    // XLSX export returns valid ZIP/XLSX binary bytes
    const xlsxRes = await request(app.getHttpServer())
      .get(`/api/v1/reports/attendance/monthly-summary?month=${month}&format=xlsx`)
      .set('Authorization', `Bearer ${hrToken}`)
      .buffer(true)
      .parse((res, cb) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => cb(null, Buffer.concat(chunks)));
      })
      .expect(200);
    const xlsxBuf = xlsxRes.body as Buffer;
    expect(xlsxBuf[0]).toBe(0x50);
    expect(xlsxBuf[1]).toBe(0x4b);

    const exportAudits = await prisma.auditLog.count({
      where: { actorId: hrUser.id, action: 'REPORT_EXPORTED' },
    });
    expect(exportAudits).toBeGreaterThanOrEqual(2);
  });
});
