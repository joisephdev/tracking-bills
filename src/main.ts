import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import type { AppConfig } from './config/configuration';
import { configureApp } from './bootstrap';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  configureApp(app);

  const config = app.get(ConfigService).get<AppConfig>('app', { infer: true });
  const port = config?.port ?? 3000;

  await app.listen(port);
  console.log(`[tracking-bills] listening on :${port} (${config?.nodeEnv ?? 'development'})`);
}

bootstrap();
