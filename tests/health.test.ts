import { afterEach, describe, expect, it } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createTestApp } from './test-app';

describe('GET /health', () => {
  let app: INestApplication;

  afterEach(async () => {
    await app?.close();
  });

  it('returns 200 with status ok and timestamp', async () => {
    app = await createTestApp();
    const res = await request(app.getHttpServer()).get('/health');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('status', 'ok');
    expect(res.body).toHaveProperty('timestamp');
    expect(() => new Date(res.body.timestamp)).not.toThrow();
  });

  it('returns JSON content type', async () => {
    app = await createTestApp();
    const res = await request(app.getHttpServer()).get('/health');

    expect(res.headers['content-type']).toMatch(/application\/json/);
  });
});
