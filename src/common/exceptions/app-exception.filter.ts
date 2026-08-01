import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import type { Response } from 'express';
import { ErrorCode } from '../../gen/tracking_bills/v1/error';
import { AppException } from './app.exception';
import { toLegacyErrorCode } from './error-code.mapper';

/**
 * Global exception filter that preserves the legacy error JSON envelope.
 */
@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  /**
   * Maps any thrown value to the { error: { code, message } } wire shape.
   *
   * @param exception: Thrown value [unknown].
   * @param host: Nest arguments host [ArgumentsHost].
   */
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();

    if (exception instanceof AppException) {
      const status = exception.getStatus();
      response.status(status).json(exception.getResponse());
      return;
    }

    if (exception instanceof NotFoundException) {
      response.status(HttpStatus.NOT_FOUND).json({
        error: {
          code: toLegacyErrorCode(ErrorCode.ERROR_CODE_NOT_FOUND),
          message: 'La ruta solicitada no existe',
        },
      });
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      const message =
        typeof body === 'string'
          ? body
          : typeof body === 'object' && body !== null && 'message' in body
            ? String((body as { message: unknown }).message)
            : 'Error interno del servidor';

      const code =
        status === HttpStatus.NOT_FOUND
          ? toLegacyErrorCode(ErrorCode.ERROR_CODE_NOT_FOUND)
          : toLegacyErrorCode(ErrorCode.ERROR_CODE_INTERNAL_ERROR);

      response.status(status).json({
        error: {
          code,
          message,
        },
      });
      return;
    }

    console.error('[unhandled]', exception);
    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      error: {
        code: toLegacyErrorCode(ErrorCode.ERROR_CODE_INTERNAL_ERROR),
        message: 'Error interno del servidor',
      },
    });
  }
}
