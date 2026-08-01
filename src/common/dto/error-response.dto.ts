import { ApiProperty } from '@nestjs/swagger';
import type { LegacyErrorCode } from '../exceptions/error-code.mapper';

/**
 * Wire-facing error body.
 *
 * Generated Error.code is ErrorCode (numeric enum); the HTTP boundary emits
 * LegacyErrorCode strings per proto JSON mapping comments. This shell
 * documents that wire shape for Swagger.
 */
class ErrorBodyDto {
  @ApiProperty({
    enum: ['NOT_FOUND', 'VALIDATION_ERROR', 'PERSISTENCE_UNAVAILABLE', 'INTERNAL_ERROR'],
    example: 'VALIDATION_ERROR',
  })
  code!: LegacyErrorCode;

  @ApiProperty({ example: 'date debe ser una fecha ISO válida (YYYY-MM-DD)' })
  message!: string;
}

/**
 * Swagger shell for the legacy error envelope { error: { code, message } }.
 */
export class ErrorResponseDto {
  @ApiProperty({ type: ErrorBodyDto })
  error!: ErrorBodyDto;
}
