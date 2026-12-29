import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import type { Response } from 'express';
import { ERROR_CODES } from '@hrms/shared';

export interface ApiErrorBody {
  code: string;
  message: string;
  details: Record<string, unknown>;
}

const STATUS_TO_CODE: Record<number, string> = {
  [HttpStatus.BAD_REQUEST]: ERROR_CODES.VALIDATION_ERROR,
  [HttpStatus.UNAUTHORIZED]: ERROR_CODES.UNAUTHORIZED,
  [HttpStatus.FORBIDDEN]: ERROR_CODES.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ERROR_CODES.NOT_FOUND,
  [HttpStatus.CONFLICT]: ERROR_CODES.CONFLICT,
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let body: ApiErrorBody = {
      code: ERROR_CODES.INTERNAL_ERROR,
      message: 'Internal server error',
      details: {},
    };

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const raw = exception.getResponse();
      if (typeof raw === 'string') {
        body = {
          code: STATUS_TO_CODE[status] ?? ERROR_CODES.INTERNAL_ERROR,
          message: raw,
          details: {},
        };
      } else if (typeof raw === 'object' && raw !== null) {
        const obj = raw as Record<string, unknown>;
        const code =
          typeof obj.code === 'string'
            ? obj.code
            : (STATUS_TO_CODE[status] ?? ERROR_CODES.INTERNAL_ERROR);
        const message = Array.isArray(obj.message)
          ? 'Validation failed'
          : typeof obj.message === 'string'
            ? obj.message
            : exception.message;
        const details =
          typeof obj.details === 'object' && obj.details !== null
            ? (obj.details as Record<string, unknown>)
            : Array.isArray(obj.message)
              ? { errors: obj.message }
              : {};
        body = { code, message, details };
      }
    }

    response.status(status).json(body);
  }
}
