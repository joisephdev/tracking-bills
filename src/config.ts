const env = (key: string, fallback: string): string =>
  process.env[key] ?? fallback;

export const config = {
  port: parseInt(env('PORT', '3000'), 10),
  nodeEnv: env('NODE_ENV', 'development'),
  isProduction: env('NODE_ENV', 'development') === 'production',
  databasePath: env(
    'DATABASE_PATH',
    env('NODE_ENV', 'development') === 'test' ? ':memory:' : 'data/tracking-bills.sqlite',
  ),
} as const;
