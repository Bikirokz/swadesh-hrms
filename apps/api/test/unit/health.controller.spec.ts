import { ServiceUnavailableException } from '@nestjs/common';
import { HealthController } from '../../src/health/health.controller.js';
import type { PrismaService } from '../../src/common/prisma/prisma.service.js';
import type { AppConfigService } from '../../src/config/app-config.service.js';

describe('HealthController', () => {
  it('throws ServiceUnavailableException when infrastructure dependencies fail', async () => {
    const mockPrisma = {
      $queryRaw: jest.fn().mockRejectedValue(new Error('db down')),
    } as unknown as PrismaService;

    const mockConfig = {
      redisUrl: 'redis://127.0.0.1:6399',
      s3: {
        endpoint: 'http://127.0.0.1:9999',
        region: 'ap-south-1',
        bucket: 'missing',
        accessKey: 'a',
        secretKey: 'b',
        forcePathStyle: true,
      },
    } as unknown as AppConfigService;

    const controller = new HealthController(mockPrisma, mockConfig);
    await expect(controller.getHealth()).rejects.toThrow(ServiceUnavailableException);
  });
});
