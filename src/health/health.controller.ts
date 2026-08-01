import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { GetHealthResponse } from '../gen/tracking_bills/v1/health';
import { HealthResponseDto } from './dto/health-response.dto';

/**
 * HTTP presentation for the HealthService.GetHealth contract.
 */
@ApiTags('Health')
@Controller('health')
export class HealthController {
  /**
   * Returns service health status.
   *
   * @returns: GetHealthResponse with status "ok" and ISO-8601 timestamp [GetHealthResponse].
   */
  @Get()
  @ApiOperation({ summary: 'Service health check' })
  @ApiOkResponse({ type: HealthResponseDto, description: 'Service is healthy' })
  getHealth(): GetHealthResponse {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }
}
