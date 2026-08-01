import { Inject, Injectable, OnModuleDestroy } from '@nestjs/common';
import type { DatabaseSync } from 'node:sqlite';
import { DATABASE } from './database.constants';

@Injectable()
export class DatabaseLifecycle implements OnModuleDestroy {
  constructor(@Inject(DATABASE) private readonly database: DatabaseSync) {}

  onModuleDestroy(): void {
    this.database.close();
  }
}
