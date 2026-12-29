import type { ArgumentsHost } from '@nestjs/common';
import { BadRequestException, HttpStatus, UnauthorizedException } from '@nestjs/common';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter.js';
import { redactSensitiveData } from '../../src/common/logging/app-logger.service.js';

function createMockHost() {
  let statusCode = 0;
  let jsonBody: unknown = null;
  const host = {
    switchToHttp: () => ({
      getResponse: () => ({
        status(code: number) {
          statusCode = code;
          return this;
        },
        json(body: unknown) {
          jsonBody = body;
          return this;
        },
      }),
    }),
  } as unknown as ArgumentsHost;

  return {
    host,
    getStatus: () => statusCode,
    getBody: () => jsonBody,
  };
}

describe('HttpExceptionFilter and AppLogger redaction', () => {
  it('formats validation errors as { code, message, details }', () => {
    const filter = new HttpExceptionFilter();
    const mock = createMockHost();
    filter.catch(new BadRequestException(['employee_code should not be empty']), mock.host);

    expect(mock.getStatus()).toBe(HttpStatus.BAD_REQUEST);
    expect(mock.getBody()).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      details: { errors: ['employee_code should not be empty'] },
    });
  });

  it('preserves explicit custom error code on UnauthorizedException', () => {
    const filter = new HttpExceptionFilter();
    const mock = createMockHost();
    filter.catch(
      new UnauthorizedException({
        code: 'UNAUTHORIZED',
        message: 'Invalid employee code or password',
        details: {},
      }),
      mock.host,
    );

    expect(mock.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
    expect(mock.getBody()).toEqual({
      code: 'UNAUTHORIZED',
      message: 'Invalid employee code or password',
      details: {},
    });
  });

  it('redacts passwords, tokens, bank account numbers and signed URLs from logs', () => {
    const sanitized = redactSensitiveData({
      employeeCode: 'ADMIN001',
      password: 'SecretPassword123',
      seedAdminPassword: 'AdminInit123!',
      accessToken: 'jwt.token.here',
      bank_account_no: '123456789012',
      signedUrl: 'https://minio.local/doc?X-Amz-Signature=abc',
    }) as Record<string, unknown>;

    expect(sanitized.employeeCode).toBe('ADMIN001');
    expect(sanitized.password).toBe('[REDACTED]');
    expect(sanitized.seedAdminPassword).toBe('[REDACTED]');
    expect(sanitized.accessToken).toBe('[REDACTED]');
    expect(sanitized.bank_account_no).toBe('[REDACTED]');
    expect(sanitized.signedUrl).toBe('[REDACTED]');
  });
});
