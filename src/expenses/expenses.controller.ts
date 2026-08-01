import { Body, Controller, Get, HttpCode, Inject, Param, Post, Query } from '@nestjs/common';
import {
  ApiBody,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import { ErrorResponseDto } from '../common/dto/error-response.dto';
import type { Expense, ListExpensesResponse } from '../gen/tracking_bills/v1/expense';
import {
  CreateExpenseDto,
  ExpenseListResponseDto,
  ExpenseResponseDto,
  ListExpensesQueryDto,
} from './dto/expense.dto';
import { ExpensesService } from './expenses.service';

/**
 * HTTP presentation for the ExpensesService RPCs (REST mapping).
 */
@ApiTags('Expenses')
@Controller('expenses')
export class ExpensesController {
  /**
   * Constructs the expenses HTTP controller.
   *
   * @param expenses: Expenses application service [ExpensesService].
   */
  constructor(@Inject(ExpensesService) private readonly expenses: ExpensesService) {}

  /**
   * Creates an expense. HTTP mirror: POST /expenses → 201.
   *
   * @param body: CreateExpenseRequest shell [CreateExpenseDto].
   *
   * @returns: Flat Expense contract body [Expense].
   */
  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Create an expense' })
  @ApiBody({
    type: CreateExpenseDto,
    examples: {
      food: {
        summary: 'Food expense',
        value: {
          date: '2026-07-31',
          amount: '10.10',
          currency: 'USD',
          category: 'comida',
        },
      },
      transport: {
        summary: 'Transport expense',
        value: {
          date: '2026-07-31',
          amount: '25.00',
          currency: 'EUR',
          category: 'transporte',
        },
      },
    },
  })
  @ApiCreatedResponse({ type: ExpenseResponseDto, description: 'Expense created' })
  @ApiUnprocessableEntityResponse({ type: ErrorResponseDto, description: 'Validation error' })
  create(@Body() body: CreateExpenseDto): Expense {
    return this.expenses.create(body);
  }

  /**
   * Lists expenses with filters and pagination. HTTP mirror: GET /expenses → 200.
   *
   * @param query: List query shell [ListExpensesQueryDto].
   *
   * @returns: ListExpensesResponse contract body [ListExpensesResponse].
   */
  @Get()
  @ApiOperation({ summary: 'List expenses with filters and pagination' })
  @ApiOkResponse({ type: ExpenseListResponseDto, description: 'Paginated expense collection' })
  @ApiUnprocessableEntityResponse({ type: ErrorResponseDto, description: 'Invalid query parameters' })
  list(@Query() query: ListExpensesQueryDto): ListExpensesResponse {
    return this.expenses.list(query);
  }

  /**
   * Fetches an expense by id. HTTP mirror: GET /expenses/:id → 200.
   *
   * @param id: Expense identifier [string].
   *
   * @returns: Flat Expense contract body [Expense].
   */
  @Get(':id')
  @ApiOperation({ summary: 'Get expense by ID' })
  @ApiParam({ name: 'id', format: 'uuid', example: '550e8400-e29b-41d4-a716-446655440000' })
  @ApiOkResponse({ type: ExpenseResponseDto, description: 'Expense found' })
  @ApiNotFoundResponse({ type: ErrorResponseDto, description: 'Expense not found' })
  findById(@Param('id') id: string): Expense {
    return this.expenses.findById(id);
  }
}
