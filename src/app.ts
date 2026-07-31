import express from 'express';
import { healthRouter } from './routes/health.js';
import { jsonError, notFound } from './errors.js';
import { config } from './config.js';
import { openDatabase } from './persistence/database.js';
import { ExpenseRepository } from './expenses/expense-repository.js';
import { expensesRouter } from './routes/expenses.js';

export function createApp(options: { databasePath?: string } = {}) {
  const app = express();
  const database = openDatabase(options.databasePath ?? config.databasePath);
  const expenses = new ExpenseRepository(database);

  app.use(express.json());

  // Routes
  app.use('/health', healthRouter);
  app.use('/expenses', expensesRouter(expenses));

  // 404 handler — must be after all routes
  app.use(notFound);

  // Error handler — must be last
  app.use(jsonError);
  app.locals.closeDatabase = () => database.close();

  return app;
}
