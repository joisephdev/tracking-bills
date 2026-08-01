import 'reflect-metadata';
import { INestApplication } from '@nestjs/common';
import { Test, TestingModuleBuilder } from '@nestjs/testing';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/bootstrap';
import { DATABASE } from '../src/database/database.constants';
import { openDatabase } from '../src/database/database.provider';

export interface CreateTestAppOptions {
  databasePath?: string;
}

/**
 * Creates a Nest application configured for integration tests.
 *
 * @param options: Optional test overrides [CreateTestAppOptions].
 *
 * @returns: Initialized Nest application [INestApplication].
 */
export async function createTestApp(
  options: CreateTestAppOptions = {},
): Promise<INestApplication> {
  let builder: TestingModuleBuilder = Test.createTestingModule({
    imports: [AppModule],
  });

  if (options.databasePath !== undefined) {
    builder = builder.overrideProvider(DATABASE).useValue(openDatabase(options.databasePath));
  }

  const module = await builder.compile();
  const app = module.createNestApplication();
  configureApp(app, { swagger: false });
  await app.init();
  return app;
}
