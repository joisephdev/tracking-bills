import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfig } from '../config/configuration';
import { DATABASE } from './database.constants';
import { DatabaseLifecycle } from './database.lifecycle';
import { openDatabase } from './database.provider';

@Global()
@Module({
  providers: [
    {
      provide: DATABASE,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const app = config.get<AppConfig>('app', { infer: true });
        return openDatabase(app?.databasePath ?? ':memory:');
      },
    },
    DatabaseLifecycle,
  ],
  exports: [DATABASE],
})
export class DatabaseModule {}
