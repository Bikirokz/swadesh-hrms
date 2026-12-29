import { Controller, Get, Inject, ServiceUnavailableException } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { HeadBucketCommand, S3Client } from '@aws-sdk/client-s3';
import Redis from 'ioredis';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AppConfigService } from '../config/app-config.service.js';
import { Public } from '../common/auth/decorators.js';

export class HealthChecksDto {
  @ApiProperty({ type: String, enum: ['up', 'down'], example: 'up' })
  postgres: 'up' | 'down';

  @ApiProperty({ type: String, enum: ['up', 'down'], example: 'up' })
  redis: 'up' | 'down';

  @ApiProperty({ type: String, enum: ['up', 'down'], example: 'up' })
  minio: 'up' | 'down';
}

export class HealthResponseDto {
  @ApiProperty({ type: String, enum: ['ok', 'degraded'], example: 'ok' })
  status: 'ok' | 'degraded';

  @ApiProperty({ type: String, example: '2026-12-18T08:50:00.000Z' })
  timestamp: string;

  @ApiProperty({ type: () => HealthChecksDto })
  checks: HealthChecksDto;
}

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(AppConfigService) private readonly config: AppConfigService,
  ) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Check API, PostgreSQL, Redis and MinIO/S3 health' })
  @ApiOkResponse({ type: HealthResponseDto })
  async getHealth(): Promise<HealthResponseDto> {
    const checks: HealthChecksDto = {
      postgres: 'down',
      redis: 'down',
      minio: 'down',
    };

    try {
      await this.prisma.$queryRaw`SELECT 1`;
      checks.postgres = 'up';
    } catch {
      checks.postgres = 'down';
    }

    const redis = new Redis(this.config.redisUrl, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      connectTimeout: 2000,
    });
    try {
      await redis.connect();
      const pong = await redis.ping();
      if (pong === 'PONG') {
        checks.redis = 'up';
      }
    } catch {
      checks.redis = 'down';
    } finally {
      redis.disconnect();
    }

    const s3 = new S3Client({
      endpoint: this.config.s3.endpoint,
      region: this.config.s3.region,
      forcePathStyle: this.config.s3.forcePathStyle,
      credentials: {
        accessKeyId: this.config.s3.accessKey,
        secretAccessKey: this.config.s3.secretKey,
      },
    });
    try {
      await s3.send(new HeadBucketCommand({ Bucket: this.config.s3.bucket }));
      checks.minio = 'up';
    } catch {
      checks.minio = 'down';
    } finally {
      s3.destroy();
    }

    const allUp =
      checks.postgres === 'up' && checks.redis === 'up' && checks.minio === 'up';
    if (!allUp) {
      throw new ServiceUnavailableException({
        code: 'HEALTH_CHECK_FAILED',
        message: 'One or more infrastructure dependencies are unavailable',
        details: checks,
      });
    }

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      checks,
    };
  }
}
