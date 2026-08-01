import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { openDatabase } from '../src/database/database.provider';
import { ExpenseRepository } from '../src/expenses/persistence/expense.repository';

const temporaryDirectories: string[] = [];

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

function isolatedDatabasePath(): string {
  const directory = mkdtempSync(join(tmpdir(), 'tracking-bills-'));
  temporaryDirectories.push(directory);
  return join(directory, 'expenses.sqlite');
}

describe('ExpenseRepository', () => {
  it('keeps exact decimal text and normalized categories', () => {
    const database = openDatabase(':memory:');
    const repository = new ExpenseRepository(database);

    const expense = repository.create(
      {
        occurredAt: '2026-07-31',
        amount: '10.10',
        currency: 'USD',
        category: '  Comida   fuera ',
      },
      new Date('2026-07-31T12:00:00.000Z'),
    );
    const fractional = repository.create({
      occurredAt: '2026-07-31',
      amount: '0.10',
      currency: 'USD',
      category: 'Comida fuera',
    });

    expect(expense.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(expense.createdAt).toBe('2026-07-31T12:00:00.000Z');
    expect(expense.category).toBe('comida fuera');
    expect(repository.findById(expense.id)?.amount).toBe('10.10');
    expect(repository.findById(fractional.id)?.amount).toBe('0.10');
    database.close();
  });

  it('persists expenses after reopening an isolated database', () => {
    const filename = isolatedDatabasePath();
    const firstDatabase = openDatabase(filename);
    const firstRepository = new ExpenseRepository(firstDatabase);
    const saved = firstRepository.create({
      occurredAt: '2026-07-30',
      amount: '25.00',
      currency: 'EUR',
      category: 'Transporte',
    });
    firstDatabase.close();

    const restartedDatabase = openDatabase(filename);
    const restartedRepository = new ExpenseRepository(restartedDatabase);
    expect(restartedRepository.findById(saved.id)).toEqual(saved);
    restartedDatabase.close();
  });
});
