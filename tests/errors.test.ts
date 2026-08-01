import { afterEach, describe, expect, it } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './test-app';

describe('404 handling', () => {
  let app: INestApplication;

  afterEach(async () => {
    await app?.close();
  });

  it('returns 404 JSON for unknown routes', async () => {
    app = await createTestApp();
    const res = await request(app.getHttpServer()).get('/nonexistent');

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error');
    expect(res.body.error).toHaveProperty('code', 'NOT_FOUND');
    expect(res.body.error).toHaveProperty('message');
  });

  it('does not expose stack trace on 404', async () => {
    app = await createTestApp();
    const res = await request(app.getHttpServer()).get('/nonexistent');

    expect(res.body).not.toHaveProperty('stack');
    expect(res.body.error).not.toHaveProperty('stack');
  });
});
