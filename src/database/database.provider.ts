import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const schema = `
  CREATE TABLE IF NOT EXISTS expenses (
    id TEXT PRIMARY KEY,
    occurred_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    amount TEXT NOT NULL,
    currency TEXT NOT NULL,
    category TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS expenses_occurred_at_id_idx
    ON expenses (occurred_at, id);
  CREATE INDEX IF NOT EXISTS expenses_category_occurred_at_id_idx
    ON expenses (category, occurred_at, id);
`;

/**
 * Opens a SQLite database and applies the schema migration idempotently.
 *
 * @param filename: SQLite file path or `:memory:` for an in-memory database [string].
 *
 * @returns: An initialized SQLite connection [DatabaseSync].
 */
export function openDatabase(filename: string): DatabaseSync {
  if (filename !== ':memory:') {
    mkdirSync(dirname(filename), { recursive: true });
  }

  const database = new DatabaseSync(filename);
  database.exec(schema);
  return database;
}
