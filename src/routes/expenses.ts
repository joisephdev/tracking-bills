import { Router } from 'express';
import { AppError } from '../errors.js';
import type { Expense, NewExpense } from '../expenses/expense.js';
import { normalizeCategory } from '../expenses/expense.js';
import { ExpenseRepository } from '../expenses/expense-repository.js';

export function expensesRouter(repository: ExpenseRepository): Router {
  const router = Router();
  router.post('/', (req, res, next) => {
    try { res.status(201).json(serializeExpense(repository.create(parseExpense(req.body)))); }
    catch (error) { next(asPersistenceError(error)); }
  });
  router.get('/', (req, res, next) => {
    try {
      const { page, limit, ...filters } = parseListQuery(req.query);
      const result = repository.list(page, limit, filters);
      res.json({
        items: result.expenses.map(serializeExpense),
        page,
        limit,
        total: result.total,
        hasNextPage: page * limit < result.total,
      });
    } catch (error) { next(asPersistenceError(error)); }
  });
  router.get('/:id', (req, res, next) => {
    try {
      const expense = repository.findById(req.params.id);
      if (!expense) throw new AppError(404, 'NOT_FOUND', 'El gasto solicitado no existe');
      res.json(serializeExpense(expense));
    } catch (error) { next(asPersistenceError(error)); }
  });
  return router;
}

function parseListQuery(query: Record<string, unknown>): { page: number; limit: number; dateFrom?: string; dateTo?: string; category?: string } {
  const page = parsePositiveInteger(query.page, 'page', 1, Number.MAX_SAFE_INTEGER);
  const limit = parsePositiveInteger(query.limit, 'limit', 20, 100);
  const dateFrom = optionalDate(query.dateFrom, 'dateFrom');
  const dateTo = optionalDate(query.dateTo, 'dateTo');
  if (dateFrom && dateTo && dateFrom > dateTo) throw validationError('dateFrom no puede ser posterior a dateTo');
  const category = optionalCategory(query.category);
  return { page, limit, dateFrom, dateTo, category };
}

function optionalDate(value: unknown, name: string): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !isIsoDate(value)) throw validationError(`${name} debe ser una fecha ISO válida (YYYY-MM-DD)`);
  return value;
}

function optionalCategory(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !value.trim()) throw validationError('category no puede estar vacía');
  return normalizeCategory(value);
}

function parsePositiveInteger(value: unknown, name: string, fallback: number, maximum: number): number {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) throw validationError(`${name} debe ser un entero positivo`);
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed > maximum) throw validationError(`${name} debe ser como máximo ${maximum}`);
  return parsed;
}

function parseExpense(body: unknown): NewExpense {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw validationError('El cuerpo debe ser un objeto JSON');
  const input = body as Record<string, unknown>;
  const date = text(input.date), amount = text(input.amount), currency = text(input.currency), category = text(input.category);
  if (!isIsoDate(date)) throw validationError('date debe ser una fecha ISO válida (YYYY-MM-DD)');
  if (!isPositiveDecimal(amount)) throw validationError('amount debe ser un decimal positivo en texto');
  if (!/^[A-Z]{3}$/.test(currency ?? '')) throw validationError('currency debe ser un código ISO de tres letras mayúsculas');
  if (!category?.trim()) throw validationError('category es obligatorio');
  return { occurredAt: date, amount, currency: currency!, category: category! };
}

const text = (value: unknown): string | undefined => typeof value === 'string' ? value : undefined;
function isIsoDate(value: string | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
const isPositiveDecimal = (value: string | undefined): value is string => Boolean(value && /^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value) && /[1-9]/.test(value));
const validationError = (message: string) => new AppError(422, 'VALIDATION_ERROR', message);
const asPersistenceError = (error: unknown): Error => error instanceof AppError ? error : new AppError(503, 'PERSISTENCE_UNAVAILABLE', 'La persistencia no está disponible');
function serializeExpense(expense: Expense) {
  return { id: expense.id, date: expense.occurredAt, amount: expense.amount, currency: expense.currency, category: expense.category, createdAt: expense.createdAt };
}
