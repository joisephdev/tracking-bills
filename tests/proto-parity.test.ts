import { describe, expect, it } from 'vitest';
import type {
  Expense as GeneratedExpense,
  ListExpensesResponse as GeneratedListExpensesResponse,
} from '../src/gen/tracking_bills/v1/expense';
import type { ExpensesService } from '../src/expenses/expenses.service';

/**
 * Contract parity gate for proto-generated types vs ExpensesService return types.
 *
 * The type-level assertions below fail COMPILATION when the service drifts
 * from the generated contract. Vitest transpiles with esbuild and does not
 * typecheck, so this file is also compiled via `tsc -p tsconfig.proto-parity.json`
 * as part of `npm run proto:check`.
 */

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2)
  ? true
  : false;
type Expect<T extends true> = T;

type ServiceExpense = ReturnType<ExpensesService['create']>;
type ServiceList = ReturnType<ExpensesService['list']>;

// Service create/findById return the generated Expense contract.
type _CreateParity = Expect<Equal<ServiceExpense, GeneratedExpense>>;
type _FindParity = Expect<Equal<ReturnType<ExpensesService['findById']>, GeneratedExpense>>;

// Service list returns the generated ListExpensesResponse contract.
type _ListParity = Expect<Equal<ServiceList, GeneratedListExpensesResponse>>;

// Every Expense field is a string — money and dates are never numeric.
type _ExpenseAllStrings = Expect<Equal<GeneratedExpense[keyof GeneratedExpense], string>>;

// Field names are camelCase exactly as the JSON contract emits them.
type _ExpenseKeys = Expect<
  Equal<keyof GeneratedExpense, 'id' | 'date' | 'amount' | 'currency' | 'category' | 'createdAt'>
>;
type _ListKeys = Expect<
  Equal<keyof GeneratedListExpensesResponse, 'items' | 'page' | 'limit' | 'total' | 'hasNextPage'>
>;

describe('proto contract parity', () => {
  it('generated Expense keeps the camelCase string-typed wire shape', () => {
    const sample = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      date: '2026-07-31',
      amount: '10.10',
      currency: 'USD',
      category: 'comida',
      createdAt: '2026-07-31T18:00:00.000Z',
    } satisfies GeneratedExpense satisfies ServiceExpense;

    expect(Object.keys(sample)).toEqual([
      'id',
      'date',
      'amount',
      'currency',
      'category',
      'createdAt',
    ]);
    expect(Object.values(sample).every((value) => typeof value === 'string')).toBe(true);
  });

  it('generated ListExpensesResponse keeps the flat legacy pagination shape', () => {
    const sample = {
      items: [],
      page: 1,
      limit: 20,
      total: 0,
      hasNextPage: false,
    } satisfies GeneratedListExpensesResponse satisfies ServiceList;

    expect(Object.keys(sample)).toEqual(['items', 'page', 'limit', 'total', 'hasNextPage']);
  });
});
