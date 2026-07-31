import type { DatabaseSync } from 'node:sqlite';
import type { Expense, NewExpense } from './expense.js';
import { newExpense } from './expense.js';

export interface ExpenseFilters {
  dateFrom?: string;
  dateTo?: string;
  category?: string;
}

interface ExpenseRow {
  id: string;
  occurred_at: string;
  created_at: string;
  amount: string;
  currency: string;
  category: string;
}

export class ExpenseRepository {
  constructor(private readonly database: DatabaseSync) {}

  create(input: NewExpense, now?: Date): Expense {
    const expense = newExpense(input, now);
    this.database.prepare(`
      INSERT INTO expenses (id, occurred_at, created_at, amount, currency, category)
      VALUES (:id, :occurredAt, :createdAt, :amount, :currency, :category)
    `).run({
      id: expense.id,
      occurredAt: expense.occurredAt,
      createdAt: expense.createdAt,
      amount: expense.amount,
      currency: expense.currency,
      category: expense.category,
    });
    return expense;
  }

  findById(id: string): Expense | undefined {
    const row = this.database.prepare(`
      SELECT id, occurred_at, created_at, amount, currency, category
      FROM expenses WHERE id = ?
    `).get(id) as ExpenseRow | undefined;

    return row && toExpense(row);
  }

  list(page: number, limit: number, filters: ExpenseFilters = {}): { expenses: Expense[]; total: number } {
    const offset = (page - 1) * limit;
    const filterBindings = {
      dateFrom: filters.dateFrom ?? null,
      dateTo: filters.dateTo ?? null,
      category: filters.category ?? null,
    };
    const bindings = { ...filterBindings, limit, offset };
    const rows = this.database.prepare(`
      SELECT id, occurred_at, created_at, amount, currency, category
      FROM expenses
      WHERE (:dateFrom IS NULL OR occurred_at >= :dateFrom)
        AND (:dateTo IS NULL OR occurred_at <= :dateTo)
        AND (:category IS NULL OR category = :category)
      ORDER BY occurred_at DESC, id ASC
      LIMIT :limit OFFSET :offset
    `).all(bindings) as unknown as ExpenseRow[];
    const count = this.database.prepare(`
      SELECT COUNT(*) AS total FROM expenses
      WHERE (:dateFrom IS NULL OR occurred_at >= :dateFrom)
        AND (:dateTo IS NULL OR occurred_at <= :dateTo)
        AND (:category IS NULL OR category = :category)
    `).get(filterBindings) as { total: number };

    return { expenses: rows.map(toExpense), total: count.total };
  }
}

function toExpense(row: ExpenseRow): Expense {
  return {
    id: row.id,
    occurredAt: row.occurred_at,
    createdAt: row.created_at,
    amount: row.amount,
    currency: row.currency,
    category: row.category,
  };
}
