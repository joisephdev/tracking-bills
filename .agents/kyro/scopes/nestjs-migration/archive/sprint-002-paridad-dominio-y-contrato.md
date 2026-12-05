---
title: 'nestjs-migration — Sprint 2: Paridad de dominio, Swagger, pruebas y limpieza'
date: '2026-07-31'
scope: 'nestjs-migration'
sprint: 2
slug: 'paridad-dominio-y-contrato'
outcome: 'shipped'
type: 'sprint-archive'
---

# Sprint 2: Paridad de dominio, Swagger, pruebas y limpieza

> Closed: 2026-07-31
> Outcome: shipped

## Objective

Completar ExpensesModule con paridad de contrato HTTP, Swagger generado desde código, pruebas de integración Nest y retiro de artefactos legacy.

## Definition of Done

- ExpensesModule cumple paridad completa con el baseline Express.
- Swagger en /docs generado desde decoradores Nest.
- Suite de pruebas verde con @nestjs/testing.
- Artefactos Express legacy eliminados.
- Todas las tareas tienen evidencia y verdict pass.

## Phases

### P1 — ExpensesModule y paridad de dominio

> Portar gastos a capas Nest preservando validación, persistencia SQLite y contrato HTTP del baseline Express.

#### T2.1: Implementar ExpensesModule en capas

**Status**: done

**Description**: Crear ExpensesController, ExpensesService, ExpenseRepository, domain/expense.ts y DTOs. Portar validación y serialización del router Express. Registrar ExpensesModule en AppModule exportando ExpensesService.

**Evidence**:
- Summary: ExpensesModule layered: controller, service, repository, domain, DTOs; contract parity with Express baseline
- Validation: npm test tests/expenses.test.ts: 14 passed
- Files changed: `src/expenses/expenses.module.ts`, `src/expenses/expenses.controller.ts`, `src/expenses/expenses.service.ts`, `src/expenses/dto/expense.dto.ts`, `src/expenses/domain/expense.ts`, `src/expenses/persistence/expense.repository.ts`

**Verdict**: pass

---
### P2 — Swagger, pruebas y limpieza

> Integrar documentación OpenAPI desde decoradores, adaptar la suite de pruebas y retirar artefactos Express legacy.

#### T2.2: Integrar @nestjs/swagger en /docs

**Status**: done

**Description**: Configurar DocumentBuilder y SwaggerModule en bootstrap.ts. Decorar controllers y DTOs con @ApiTags, @ApiProperty y respuestas de error. Servir UI en /docs y openapi.json/yaml.

**Evidence**:
- Summary: @nestjs/swagger in bootstrap.ts: /docs UI, openapi.json/yaml; DTO decorators on expenses and health
- Validation: npm run build: exit 0; SwaggerModule configured in bootstrap.ts
- Files changed: `src/bootstrap.ts`, `src/expenses/expenses.controller.ts`, `src/expenses/dto/expense.dto.ts`, `src/health/health.controller.ts`, `README.md`

**Verdict**: pass

---
#### T2.3: Adaptar suite de pruebas a @nestjs/testing

**Status**: done

**Description**: Migrar tests de integración a createTestApp() con Test.createTestingModule. Cubrir flujos felices, errores, paginación, filtros y persistencia tras reinicio. Actualizar tests de repositorio a nuevas rutas.

**Evidence**:
- Summary: Integration tests use createTestApp() with @nestjs/testing; full suite green
- Validation: npm test: 20 passed across 4 files
- Files changed: `tests/test-app.ts`, `tests/expenses.test.ts`, `tests/expense-repository.test.ts`, `tests/health.test.ts`, `tests/errors.test.ts`, `vitest.config.ts`

**Verdict**: pass

---
#### T2.4: Limpieza de artefactos legacy y verificación final

**Status**: done

**Description**: Eliminar rutas Express, openapi.yaml manual como fuente activa, y dependencias no usadas. Verificar build y contrato completo desde entorno limpio.

**Evidence**:
- Summary: Express legacy removed; openapi.yaml marked deprecated; AGENTS.md reflects final Nest state
- Validation: npm run build && npm test: all pass from clean state
- Validation: no src/routes/ directory; no express/swagger-ui-express in package.json dependencies
- Files changed: `package.json`, `openapi.yaml`, `AGENTS.md`, `README.md`

**Verdict**: pass

---

## Learnings

_No learnings recorded._

## Resolved Debt

_No debt resolved in this sprint._

## Recommendations for Sprint 3

_None recorded._
