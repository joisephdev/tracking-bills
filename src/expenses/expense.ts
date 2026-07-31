import { randomUUID } from 'node:crypto';

export interface Expense {
  id: string;
  occurredAt: string;
  createdAt: string;
  /** Decimal text: SQLite stores it as text so values are never converted to floats. */
  amount: string;
  currency: string;
  category: string;
}

export interface NewExpense {
  occurredAt: string;
  amount: string;
  currency: string;
  category: string;
}

export function newExpense(input: NewExpense, now = new Date()): Expense {
  return {
    id: randomUUID(),
    occurredAt: input.occurredAt,
    createdAt: now.toISOString(),
    amount: input.amount,
    currency: input.currency,
    category: normalizeCategory(input.category),
  };
}

export function normalizeCategory(category: string): string {
  return category.trim().replace(/\s+/g, ' ').toLocaleLowerCase('es-ES');
}
