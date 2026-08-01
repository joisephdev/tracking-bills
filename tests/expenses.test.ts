import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './test-app';

const directories: string[] = [];

afterEach(() => {
  for (const directory of directories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

function databasePath(): string {
  const directory = mkdtempSync(join(tmpdir(), 'tracking-bills-api-'));
  directories.push(directory);
  return join(directory, 'expenses.sqlite');
}

describe('expenses API', () => {
  let app: INestApplication;

  afterEach(async () => {
    await app?.close();
  });

  it('creates an expense, preserves its decimal, and retrieves it after restart', async () => {
    const filename = databasePath();
    app = await createTestApp({ databasePath: filename });
    const created = await request(app.getHttpServer())
      .post('/expenses')
      .send({ date: '2026-07-31', amount: '10.10', currency: 'USD', category: ' Comida ' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({
      date: '2026-07-31',
      amount: '10.10',
      currency: 'USD',
      category: 'comida',
    });
    await app.close();

    app = await createTestApp({ databasePath: filename });
    const fetched = await request(app.getHttpServer()).get(`/expenses/${created.body.id}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body).toEqual(created.body);
  });

  it.each([
    { date: '2026-02-30', amount: '1.00', currency: 'USD', category: 'Food' },
    { date: '2026-07-31', amount: '0', currency: 'USD', category: 'Food' },
    { date: '2026-07-31', amount: '-1.00', currency: 'USD', category: 'Food' },
    { date: '2026-07-31', amount: '1.00', currency: 'US', category: 'Food' },
    { date: '2026-07-31', amount: '1.00', currency: 'USD', category: '  ' },
  ])('rejects invalid input atomically', async (payload) => {
    app = await createTestApp({ databasePath: databasePath() });
    const response = await request(app.getHttpServer()).post('/expenses').send(payload);
    expect(response.status).toBe(422);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns the documented JSON 404 for an unknown ID', async () => {
    app = await createTestApp({ databasePath: databasePath() });
    const response = await request(app.getHttpServer()).get('/expenses/not-here');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });

  it('lists expenses in stable date-descending order with bounded pagination', async () => {
    app = await createTestApp({ databasePath: databasePath() });
    for (const expense of [
      { date: '2026-07-29', amount: '1.00', currency: 'USD', category: 'first' },
      { date: '2026-07-31', amount: '2.00', currency: 'USD', category: 'second' },
      { date: '2026-07-30', amount: '3.00', currency: 'USD', category: 'third' },
    ]) {
      expect((await request(app.getHttpServer()).post('/expenses').send(expense)).status).toBe(201);
    }

    const firstPage = await request(app.getHttpServer()).get('/expenses?page=1&limit=2');
    const secondPage = await request(app.getHttpServer()).get('/expenses?page=2&limit=2');
    expect(firstPage.status).toBe(200);
    expect(firstPage.body).toMatchObject({ page: 1, limit: 2, total: 3, hasNextPage: true });
    expect(firstPage.body.items.map((item: { date: string }) => item.date)).toEqual([
      '2026-07-31',
      '2026-07-30',
    ]);
    expect(secondPage.body).toMatchObject({ page: 2, limit: 2, total: 3, hasNextPage: false });
    expect(secondPage.body.items.map((item: { date: string }) => item.date)).toEqual(['2026-07-29']);
  });

  it('lists an empty collection and rejects unbounded page sizes', async () => {
    app = await createTestApp({ databasePath: databasePath() });
    const empty = await request(app.getHttpServer()).get('/expenses');
    expect(empty.body).toEqual({ items: [], page: 1, limit: 20, total: 0, hasNextPage: false });
    const invalid = await request(app.getHttpServer()).get('/expenses?limit=101');
    expect(invalid.status).toBe(422);
    expect(invalid.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('filters inclusively by date and normalized category while retaining pagination', async () => {
    app = await createTestApp({ databasePath: databasePath() });
    for (const expense of [
      { date: '2026-07-01', amount: '1.00', currency: 'USD', category: 'Comida' },
      { date: '2026-07-02', amount: '2.00', currency: 'USD', category: 'Transporte' },
      { date: '2026-07-03', amount: '3.00', currency: 'USD', category: ' comida ' },
    ]) {
      await request(app.getHttpServer()).post('/expenses').send(expense);
    }
    const response = await request(app.getHttpServer()).get(
      '/expenses?dateFrom=2026-07-01&dateTo=2026-07-03&category=COMIDA&limit=1',
    );
    expect(response.body).toMatchObject({ page: 1, limit: 1, total: 2, hasNextPage: true });
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0]).toMatchObject({ date: '2026-07-03', category: 'comida' });
    const noMatches = await request(app.getHttpServer()).get('/expenses?category=hogar');
    expect(noMatches.body).toMatchObject({ items: [], total: 0, hasNextPage: false });
  });

  it.each([
    'dateFrom=2026-02-30',
    'dateFrom=2026-07-03&dateTo=2026-07-01',
    'category=%20%20',
    'page=0',
  ])('rejects invalid list filters', async (query) => {
    app = await createTestApp({ databasePath: databasePath() });
    const response = await request(app.getHttpServer()).get(`/expenses?${query}`);
    expect(response.status).toBe(422);
    expect(response.headers['content-type']).toMatch(/application\/json/);
    expect(response.body.error).toMatchObject({ code: 'VALIDATION_ERROR' });
    expect(response.body.error).not.toHaveProperty('stack');
  });
});
