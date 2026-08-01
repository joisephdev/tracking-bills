import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode } from '../../gen/tracking_bills/v1/error';
import { toLegacyErrorCode } from './error-code.mapper';

/**
 * Application exception that serializes the proto Error envelope using
 * legacy string codes on the HTTP wire.
 */
export class AppException extends HttpException {
  /**
   * Creates an AppException with a generated ErrorCode and HTTP status.
   *
   * @param code: Generated ErrorCode enum value [ErrorCode].
   * @param statusCode: HTTP status code [number].
   * @param message: Human-readable Spanish message [string].
   */
  constructor(
    public readonly code: ErrorCode,
    statusCode: number,
    message: string,
  ) {
    super({ error: { code: toLegacyErrorCode(code), message } }, statusCode);
  }

  /**
   * Builds a 404 NOT_FOUND exception.
   *
   * @param message: Human-readable Spanish message [string].
   *
   * @returns: AppException with ErrorCode.ERROR_CODE_NOT_FOUND [AppException].
   */
  static notFound(message: string): AppException {
    return new AppException(ErrorCode.ERROR_CODE_NOT_FOUND, HttpStatus.NOT_FOUND, message);
  }

  /**
   * Builds a 422 VALIDATION_ERROR exception.
   *
   * @param message: Human-readable Spanish message [string].
   *
   * @returns: AppException with ErrorCode.ERROR_CODE_VALIDATION_ERROR [AppException].
   */
  static validation(message: string): AppException {
    return new AppException(
      ErrorCode.ERROR_CODE_VALIDATION_ERROR,
      HttpStatus.UNPROCESSABLE_ENTITY,
      message,
    );
  }

  /**
   * Builds a 503 PERSISTENCE_UNAVAILABLE exception.
   *
   * @param message: Human-readable Spanish message [string].
   *
   * @returns: AppException with ErrorCode.ERROR_CODE_PERSISTENCE_UNAVAILABLE [AppException].
   */
  static persistenceUnavailable(message: string): AppException {
    return new AppException(
      ErrorCode.ERROR_CODE_PERSISTENCE_UNAVAILABLE,
      HttpStatus.SERVICE_UNAVAILABLE,
      message,
    );
  }

  /**
   * Builds a 500 INTERNAL_ERROR exception.
   *
   * @param message: Human-readable Spanish message [string].
   *
   * @returns: AppException with ErrorCode.ERROR_CODE_INTERNAL_ERROR [AppException].
   */
  static internal(message: string): AppException {
    return new AppException(
      ErrorCode.ERROR_CODE_INTERNAL_ERROR,
      HttpStatus.INTERNAL_SERVER_ERROR,
      message,
    );
  }
}
