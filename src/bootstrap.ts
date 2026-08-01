import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { AppConfig } from './config/configuration';
import { AppExceptionFilter } from './common/exceptions/app-exception.filter';

export interface ConfigureAppOptions {
  swagger?: boolean;
}

/**
 * Applies shared HTTP configuration used by the runtime and tests.
 *
 * @param app: Nest application instance [INestApplication].
 * @param options: Optional feature toggles [ConfigureAppOptions].
 */
export function configureApp(app: INestApplication, options: ConfigureAppOptions = {}): void {
  app.useGlobalFilters(new AppExceptionFilter());

  if (options.swagger !== false) {
    const appConfig = app.get(ConfigService).get<AppConfig>('app', { infer: true });
    const port = appConfig?.port ?? 3000;

    const openApiConfig = new DocumentBuilder()
      .setTitle('Tracking Bills API')
      .setDescription(
        [
          'Single-owner REST/JSON API to register, persist, and query personal expenses.',
          '',
          'Use **Try it out** on any endpoint, fill parameters or the request body, then click **Execute** to call the API from this page.',
        ].join('\n'),
      )
      .setVersion('0.1.0')
      .addServer(`http://localhost:${port}`, 'Local development')
      .addTag('Health', 'Service health checks')
      .addTag('Expenses', 'Personal expense records')
      .build();

    const document = SwaggerModule.createDocument(app, openApiConfig);

    SwaggerModule.setup('docs', app, document, {
      jsonDocumentUrl: 'docs/openapi.json',
      yamlDocumentUrl: 'docs/openapi.yaml',
      customSiteTitle: 'Tracking Bills API — Swagger UI',
      swaggerOptions: {
        persistAuthorization: true,
        tryItOutEnabled: true,
        displayRequestDuration: true,
        docExpansion: 'list',
        filter: true,
        showExtensions: true,
        syntaxHighlight: { activate: true, theme: 'monokai' },
      },
    });
  }
}
