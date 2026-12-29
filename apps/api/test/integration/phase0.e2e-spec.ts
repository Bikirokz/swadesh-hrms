import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module.js';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter.js';
import { AppLoggerService } from '../../src/common/logging/app-logger.service.js';
import { PrismaService } from '../../src/common/prisma/prisma.service.js';
import { validateSeedPassword } from '../../prisma/seed.js';

describe('Phase 0 Foundation Integration Tests', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication({ logger: new AppLoggerService() });
    app.setGlobalPrefix('api/v1');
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
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/health reports postgres, redis, and minio up', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health').expect(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.checks).toEqual({
      postgres: 'up',
      redis: 'up',
      minio: 'up',
    });
  });

  it('POST /api/v1/auth/login succeeds for seeded ADMIN001 and returns JWT', async () => {
    const seedPassword = validateSeedPassword(process.env.SEED_ADMIN_PASSWORD);
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        employee_code: 'admin001',
        password: seedPassword,
      })
      .expect(200);

    expect(typeof res.body.accessToken).toBe('string');
    expect(res.body.tokenType).toBe('Bearer');
    expect(res.body.mustChangePassword).toBe(true);
    expect(res.body.user.employeeCode).toBe('ADMIN001');
    expect(res.body.user.role).toBe('ADMIN');
  });

  it('POST /api/v1/auth/login returns standard error format on invalid password', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        employee_code: 'ADMIN001',
        password: 'WrongPassword123!',
      })
      .expect(401);

    expect(res.body).toEqual({
      code: 'UNAUTHORIZED',
      message: 'Invalid employee code or password',
      details: {},
    });
  });

  it('POST /api/v1/auth/login returns VALIDATION_ERROR format on invalid DTO', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({
        employee_code: '',
        password: 'short',
        unexpectedField: true,
      })
      .expect(400);

    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.message).toBe('Validation failed');
    expect(Array.isArray(res.body.details.errors)).toBe(true);
  });

  it('Seeded database contains DEV_ONLY_OFFICE, ADMIN001, default settings and leave types', async () => {
    const admin = await prisma.user.findUnique({ where: { employeeCode: 'ADMIN001' } });
    const devLoc = await prisma.location.findFirst({
      where: { name: 'DEV_ONLY_OFFICE (DO NOT USE IN PROD)' },
    });
    const leaveTypesCount = await prisma.leaveType.count();
    const settingsCount = await prisma.setting.count();

    expect(admin).not.toBeNull();
    expect(devLoc).not.toBeNull();
    expect(devLoc?.latitude).toBe(0);
    expect(devLoc?.longitude).toBe(0);
    expect(leaveTypesCount).toBeGreaterThanOrEqual(4);
    expect(settingsCount).toBeGreaterThanOrEqual(21);
  });
});
