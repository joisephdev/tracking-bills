import { ApiProperty } from '@nestjs/swagger';
import type { GetHealthResponse } from '../../gen/tracking_bills/v1/health';

/**
 * Swagger shell for GetHealthResponse (GET /health 200 body).
 */
export class HealthResponseDto implements GetHealthResponse {
  @ApiProperty({ enum: ['ok'], example: 'ok' })
  status!: string;

  @ApiProperty({ format: 'date-time', example: '2026-07-31T18:00:00.000Z' })
  timestamp!: string;
}
