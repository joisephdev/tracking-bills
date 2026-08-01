import { registerAs } from '@nestjs/config';

export interface AppConfig {
  port: number;
  nodeEnv: string;
  databasePath: string;
}

export default registerAs(
  'app',
  (): AppConfig => ({
    port: parseInt(process.env.PORT ?? '3000', 10),
    nodeEnv: process.env.NODE_ENV ?? 'development',
    databasePath:
      process.env.DATABASE_PATH ??
      (process.env.NODE_ENV === 'test' ? ':memory:' : 'data/tracking-bills.sqlite'),
  }),
);
