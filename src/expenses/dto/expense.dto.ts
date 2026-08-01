import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type {
  CreateExpenseRequest,
  Expense,
  ListExpensesRequest,
  ListExpensesResponse,
} from '../../gen/tracking_bills/v1/expense';

/**
 * Swagger shell for CreateExpenseRequest (POST /expenses body).
 */
export class CreateExpenseDto implements CreateExpenseRequest {
  @ApiProperty({ example: '2026-07-31', description: 'Occurrence date (YYYY-MM-DD)' })
  date!: string;

  @ApiProperty({ example: '10.10', description: 'Positive decimal text amount' })
  amount!: string;

  @ApiProperty({ example: 'USD', description: 'ISO 4217 currency code' })
  currency!: string;

  @ApiProperty({ example: 'comida', description: 'Expense category' })
  category!: string;
}

/**
 * Swagger shell for the generated Expense message (HTTP response body).
 */
export class ExpenseResponseDto implements Expense {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: '2026-07-31' })
  date!: string;

  @ApiProperty({ example: '10.10' })
  amount!: string;

  @ApiProperty({ example: 'USD' })
  currency!: string;

  @ApiProperty({ example: 'comida' })
  category!: string;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;
}

/**
 * Swagger shell for ListExpensesResponse (GET /expenses 200 body).
 */
export class ExpenseListResponseDto implements ListExpensesResponse {
  @ApiProperty({ type: [ExpenseResponseDto] })
  items!: ExpenseResponseDto[];

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  limit!: number;

  @ApiProperty({ example: 42 })
  total!: number;

  @ApiProperty({ example: true })
  hasNextPage!: boolean;
}

/**
 * HTTP query-string wire shape for ListExpensesRequest.
 *
 * page/limit arrive as strings from Express query parsing; the service
 * converts them to the numeric fields of ListExpensesRequest. Filter
 * fields reuse the generated string types.
 */
export type ListExpensesQueryWire = {
  page?: string;
  limit?: string;
  dateFrom?: ListExpensesRequest['dateFrom'];
  dateTo?: ListExpensesRequest['dateTo'];
  category?: ListExpensesRequest['category'];
};

/**
 * Swagger shell for GET /expenses query parameters.
 */
export class ListExpensesQueryDto implements ListExpensesQueryWire {
  @ApiPropertyOptional({ example: 1, minimum: 1 })
  page?: string;

  @ApiPropertyOptional({ example: 20, minimum: 1, maximum: 100 })
  limit?: string;

  @ApiPropertyOptional({ example: '2026-07-01' })
  dateFrom?: string;

  @ApiPropertyOptional({ example: '2026-07-31' })
  dateTo?: string;

  @ApiPropertyOptional({ example: 'comida' })
  category?: string;
}
