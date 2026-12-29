import 'reflect-metadata';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { Test } from '@nestjs/testing';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function exportOpenApi(): Promise<void> {
  // Supply safe non-secret defaults before importing AppModule (which runs ConfigModule validation).
  process.env.DATABASE_URL ??= 'postgresql://placeholder:placeholder@localhost:5432/hrms';
  process.env.REDIS_URL ??= 'redis://localhost:6379';
  process.env.S3_ENDPOINT ??= 'http://localhost:9000';
  process.env.S3_BUCKET ??= 'hrms-dev';
  process.env.S3_ACCESS_KEY ??= 'placeholder';
  process.env.S3_SECRET_KEY ??= 'placeholder';
  process.env.JWT_ACCESS_SECRET ??= 'openapi_placeholder_access_secret_32ch';
  process.env.JWT_REFRESH_SECRET ??= 'openapi_placeholder_refresh_secret_32c';
  process.env.BANK_ENCRYPTION_KEY ??=
    '0000000000000000000000000000000000000000000000000000000000000000';
  process.env.SMTP_HOST ??= 'localhost';

  const [{ AppModule }, { PrismaService }] = await Promise.all([
    import('../src/app.module.js'),
    import('../src/common/prisma/prisma.service.js'),
  ]);

  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  })
    .overrideProvider(PrismaService)
    .useValue({
      onModuleInit: async () => undefined,
      onModuleDestroy: async () => undefined,
    })
    .compile();

  const app = moduleRef.createNestApplication();
  app.setGlobalPrefix('api/v1');
  await app.init();

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Swadesh HRMS API')
    .setDescription('Swadesh HRMS MVP REST API (v2.0 specification)')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  const outPath = resolve(process.cwd(), '../../packages/shared/openapi/openapi.json');
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(document, null, 2)}\n`, 'utf8');

  await app.close();
  process.stdout.write(`Exported OpenAPI spec to ${outPath}\n`);
}

void exportOpenApi();
