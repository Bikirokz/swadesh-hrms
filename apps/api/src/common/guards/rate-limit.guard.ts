import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { RedisService } from '../redis/redis.service.js';
import { getRequestIp } from '../crypto/crypto.util.js';

export interface RateLimitOptions {
  keyPrefix: string;
  ipMax: number;
  windowSeconds: number;
  codeMax?: number;
}

export const RATE_LIMIT_KEY = 'rateLimit';
export const RateLimit = (options: RateLimitOptions) =>
  SetMetadata(RATE_LIMIT_KEY, options);

@Injectable()
export class AuthRateLimitGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(RedisService) private readonly redis: RedisService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const opts = this.reflector.getAllAndOverride<RateLimitOptions | undefined>(
      RATE_LIMIT_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!opts) return true;

    const req = context.switchToHttp().getRequest<Request>();
    const ip = getRequestIp(req) ?? 'unknown';

    const ipCheck = await this.redis.checkRateLimit(
      `rl:${opts.keyPrefix}:ip:${ip}`,
      opts.ipMax,
      opts.windowSeconds,
    );
    if (!ipCheck.allowed) {
      throw new HttpException(
        {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please try again later.',
          details: {},
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (opts.codeMax && req.body && typeof req.body === 'object') {
      const rawCode = (req.body as Record<string, unknown>).employee_code;
      if (typeof rawCode === 'string' && rawCode.trim()) {
        const code = rawCode.trim().toUpperCase();
        const codeCheck = await this.redis.checkRateLimit(
          `rl:${opts.keyPrefix}:code:${code}`,
          opts.codeMax,
          opts.windowSeconds,
        );
        if (!codeCheck.allowed) {
          throw new HttpException(
            {
              code: 'RATE_LIMITED',
              message: 'Too many requests. Please try again later.',
              details: {},
            },
            HttpStatus.TOO_MANY_REQUESTS,
          );
        }
      }
    }

    return true;
  }
}
