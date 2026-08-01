import { Inject, Injectable } from '@nestjs/common';
import { AppException } from '../common/exceptions/app.exception';
import type {
  CreateExpenseRequest,
  Expense as ContractExpense,
  ListExpensesResponse,
} from '../gen/tracking_bills/v1/expense';
import type { Expense as DomainExpense, NewExpense } from './domain/expense';
import { normalizeCategory } from './domain/expense';
import type { CreateExpenseDto, ListExpensesQueryDto } from './dto/expense.dto';
import { ExpenseRepository } from './persistence/expense.repository';

/**
 * Application service for expense use cases.
 *
 * Returns generated contract types (Expense / ListExpensesResponse) on the
 * HTTP boundary. Domain persistence still uses occurredAt internally.
 */
@Injectable()
export class ExpensesService {
  /**
   * Constructs the expenses application service.
   *
   * @param repository: Expense persistence adapter [ExpenseRepository].
   */
  constructor(@Inject(ExpenseRepository) private readonly repository: ExpenseRepository) {}

  /**
   * Creates a validated expense.
   *
   * @param input: Create request body [CreateExpenseDto].
   *
   * @returns: Contract Expense (flat HTTP body) [ContractExpense].
   */
  create(input: CreateExpenseDto): ContractExpense {
    try {
      return serializeExpense(this.repository.create(parseExpense(input)));
    } catch (error) {
      throw asPersistenceError(error);
    }
  }

  /**
   * Retrieves an expense by identifier.
   *
   * @param id: Expense identifier [string].
   *
   * @returns: Contract Expense (flat HTTP body) [ContractExpense].
   */
  findById(id: string): ContractExpense {
    try {
      const expense = this.repository.findById(id);
      if (!expense) {
        throw AppException.notFound('El gasto solicitado no existe');
      }
      return serializeExpense(expense);
    } catch (error) {
      throw asPersistenceError(error);
    }
  }

  /**
   * Lists expenses with filters and pagination.
   *
   * @param query: HTTP query parameters [ListExpensesQueryDto].
   *
   * @returns: Paginated list matching ListExpensesResponse [ListExpensesResponse].
   */
  list(query: ListExpensesQueryDto): ListExpensesResponse {
    try {
      const { page, limit, ...filters } = parseListQuery(query);
      const result = this.repository.list(page, limit, filters);
      return {
        items: result.expenses.map(serializeExpense),
        page,
        limit,
        total: result.total,
        hasNextPage: page * limit < result.total,
      };
    } catch (error) {
      throw asPersistenceError(error);
    }
  }
}

/**
 * Parses and validates list query parameters.
 *
 * @param query: HTTP query DTO [ListExpensesQueryDto].
 *
 * @returns: Normalized page, limit and optional filters.
 */
function parseListQuery(query: ListExpensesQueryDto): {
  page: number;
  limit: number;
  dateFrom?: string;
  dateTo?: string;
  category?: string;
} {
  const page = parsePositiveInteger(query.page, 'page', 1, Number.MAX_SAFE_INTEGER);
  const limit = parsePositiveInteger(query.limit, 'limit', 20, 100);
  const dateFrom = optionalDate(query.dateFrom, 'dateFrom');
  const dateTo = optionalDate(query.dateTo, 'dateTo');
  if (dateFrom && dateTo && dateFrom > dateTo) {
    throw AppException.validation('dateFrom no puede ser posterior a dateTo');
  }
  const category = optionalCategory(query.category);
  return { page, limit, dateFrom, dateTo, category };
}

/**
 * Validates an optional ISO date query parameter.
 *
 * @param value: Raw query value [string | undefined].
 * @param name: Parameter name for error messages [string].
 *
 * @returns: Validated date or undefined [string | undefined].
 */
function optionalDate(value: string | undefined, name: string): string | undefined {
  if (value === undefined) return undefined;
  if (!isIsoDate(value)) {
    throw AppException.validation(`${name} debe ser una fecha ISO válida (YYYY-MM-DD)`);
  }
  return value;
}

/**
 * Validates and normalizes an optional category filter.
 *
 * @param value: Raw query value [string | undefined].
 *
 * @returns: Normalized category or undefined [string | undefined].
 */
function optionalCategory(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  if (!value.trim()) {
    throw AppException.validation('category no puede estar vacía');
  }
  return normalizeCategory(value);
}

/**
 * Parses a positive integer query parameter with fallback and maximum.
 *
 * @param value: Raw query value [string | undefined].
 * @param name: Parameter name for error messages [string].
 * @param fallback: Default when omitted [number].
 * @param maximum: Inclusive upper bound [number].
 *
 * @returns: Parsed integer [number].
 */
function parsePositiveInteger(
  value: string | undefined,
  name: string,
  fallback: number,
  maximum: number,
): number {
  if (value === undefined) return fallback;
  if (!/^[1-9]\d*$/.test(value)) {
    throw AppException.validation(`${name} debe ser un entero positivo`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed > maximum) {
    throw AppException.validation(`${name} debe ser como máximo ${maximum}`);
  }
  return parsed;
}

/**
 * Validates CreateExpenseRequest fields and maps to domain NewExpense.
 *
 * @param body: Create request [CreateExpenseRequest].
 *
 * @returns: Domain new-expense input [NewExpense].
 */
function parseExpense(body: CreateExpenseRequest): NewExpense {
  const date = body.date;
  const amount = body.amount;
  const currency = body.currency;
  const category = body.category;

  if (!isIsoDate(date)) {
    throw AppException.validation('date debe ser una fecha ISO válida (YYYY-MM-DD)');
  }
  if (!isPositiveDecimal(amount)) {
    throw AppException.validation('amount debe ser un decimal positivo en texto');
  }
  if (!/^[A-Z]{3}$/.test(currency ?? '')) {
    throw AppException.validation('currency debe ser un código ISO de tres letras mayúsculas');
  }
  if (!category?.trim()) {
    throw AppException.validation('category es obligatorio');
  }

  return { occurredAt: date, amount, currency, category };
}

/**
 * Checks whether a value is a valid YYYY-MM-DD calendar date.
 *
 * @param value: Candidate date string [string | undefined].
 *
 * @returns: True when the value is a valid ISO calendar date [boolean].
 */
function isIsoDate(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/**
 * Checks whether a value is a positive decimal text amount.
 *
 * @param value: Candidate amount string [string | undefined].
 *
 * @returns: True when the value is a positive decimal text [boolean].
 */
function isPositiveDecimal(value: string | undefined): value is string {
  return Boolean(
    value && /^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value) && /[1-9]/.test(value),
  );
}

/**
 * Maps unknown failures to PERSISTENCE_UNAVAILABLE unless already AppException.
 *
 * @param error: Caught value [unknown].
 *
 * @returns: AppException or rethrows AppException [AppException | Error].
 */
function asPersistenceError(error: unknown): AppException | Error {
  if (error instanceof AppException) return error;
  return AppException.persistenceUnavailable('La persistencia no está disponible');
}

/**
 * Maps a domain expense to the generated contract Expense (occurredAt → date).
 *
 * @param expense: Domain expense [DomainExpense].
 *
 * @returns: Contract Expense for the HTTP boundary [ContractExpense].
 */
function serializeExpense(expense: DomainExpense): ContractExpense {
  return {
    id: expense.id,
    date: expense.occurredAt,
    amount: expense.amount,
    currency: expense.currency,
    category: expense.category,
    createdAt: expense.createdAt,
  };
}
