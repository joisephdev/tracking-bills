import { ErrorCode } from '../../gen/tracking_bills/v1/error';

/**
 * Legacy string codes emitted on the HTTP/JSON wire.
 *
 * Proto comments require serializing ErrorCode without the ERROR_CODE_ prefix;
 * ERROR_CODE_UNSPECIFIED is never emitted.
 */
export type LegacyErrorCode =
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'PERSISTENCE_UNAVAILABLE'
  | 'INTERNAL_ERROR';

/**
 * Maps a generated ErrorCode enum value to the legacy HTTP string code.
 *
 * @param code: Generated ErrorCode enum value [ErrorCode].
 *
 * @returns: Legacy wire string code [LegacyErrorCode].
 */
export function toLegacyErrorCode(code: ErrorCode): LegacyErrorCode {
  switch (code) {
    case ErrorCode.ERROR_CODE_NOT_FOUND:
      return 'NOT_FOUND';
    case ErrorCode.ERROR_CODE_VALIDATION_ERROR:
      return 'VALIDATION_ERROR';
    case ErrorCode.ERROR_CODE_PERSISTENCE_UNAVAILABLE:
      return 'PERSISTENCE_UNAVAILABLE';
    case ErrorCode.ERROR_CODE_INTERNAL_ERROR:
      return 'INTERNAL_ERROR';
    case ErrorCode.ERROR_CODE_UNSPECIFIED:
    case ErrorCode.UNRECOGNIZED:
      throw new Error(`ErrorCode ${String(code)} must not be emitted on the HTTP boundary`);
    default: {
      const _exhaustive: never = code;
      throw new Error(`Unhandled ErrorCode: ${String(_exhaustive)}`);
    }
  }
}

/**
 * Maps a legacy HTTP string code to the generated ErrorCode enum.
 *
 * @param code: Legacy wire string code [LegacyErrorCode].
 *
 * @returns: Generated ErrorCode enum value [ErrorCode].
 */
export function fromLegacyErrorCode(code: LegacyErrorCode): ErrorCode {
  switch (code) {
    case 'NOT_FOUND':
      return ErrorCode.ERROR_CODE_NOT_FOUND;
    case 'VALIDATION_ERROR':
      return ErrorCode.ERROR_CODE_VALIDATION_ERROR;
    case 'PERSISTENCE_UNAVAILABLE':
      return ErrorCode.ERROR_CODE_PERSISTENCE_UNAVAILABLE;
    case 'INTERNAL_ERROR':
      return ErrorCode.ERROR_CODE_INTERNAL_ERROR;
    default: {
      const _exhaustive: never = code;
      throw new Error(`Unhandled LegacyErrorCode: ${String(_exhaustive)}`);
    }
  }
}
