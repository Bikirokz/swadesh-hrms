import { LoggerService } from '@nestjs/common';

const REDACTED_KEYS = new Set([
  'password',
  'temporarypassword',
  'seedadminpassword',
  'otp',
  'token',
  'accesstoken',
  'refreshtoken',
  'authorization',
  'cookie',
  'bankaccountno',
  'bank_account_no',
  'bank_account_no_enc',
  'signedurl',
  'jwt_access_secret',
  'jwt_refresh_secret',
  'bank_encryption_key',
  's3_secret_key',
]);

export function redactSensitiveData(input: unknown): unknown {
  if (input === null || input === undefined) {
    return input;
  }
  if (Array.isArray(input)) {
    return input.map((item) => redactSensitiveData(item));
  }
  if (typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (REDACTED_KEYS.has(k.toLowerCase())) {
        out[k] = '[REDACTED]';
      } else {
        out[k] = redactSensitiveData(v);
      }
    }
    return out;
  }
  return input;
}

export class AppLoggerService implements LoggerService {
  private write(level: string, message: unknown, context?: string, trace?: string): void {
    const payload = redactSensitiveData({
      timestamp: new Date().toISOString(),
      level,
      context: context ?? 'Application',
      message,
      ...(trace ? { trace } : {}),
    });
    const line = JSON.stringify(payload);
    if (level === 'error') {
      process.stderr.write(`${line}\n`);
    } else {
      process.stdout.write(`${line}\n`);
    }
  }

  log(message: unknown, context?: string): void {
    this.write('info', message, context);
  }

  error(message: unknown, trace?: string, context?: string): void {
    this.write('error', message, context, trace);
  }

  warn(message: unknown, context?: string): void {
    this.write('warn', message, context);
  }

  debug(message: unknown, context?: string): void {
    this.write('debug', message, context);
  }

  verbose(message: unknown, context?: string): void {
    this.write('verbose', message, context);
  }
}
