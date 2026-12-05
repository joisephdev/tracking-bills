---
title: 'nestjs-migration — Sprint 1: Bootstrap NestJS, arquitectura modular y fundación'
date: '2026-07-31'
scope: 'nestjs-migration'
sprint: 1
slug: 'bootstrap-nestjs'
outcome: 'shipped'
type: 'sprint-archive'
---

# Sprint 1: Bootstrap NestJS, arquitectura modular y fundación

> Closed: 2026-07-31
> Outcome: shipped

## Objective

Establecer la fundación NestJS con módulos globales, manejo de errores, salud del servicio y documentación de arquitectura para extensión futura.

## Definition of Done

- NestJS arranca con AppModule, ConfigModule y DatabaseModule globales.
- GET /health y errores 404 cumplen el contrato JSON del baseline Express.
- AGENTS.md y CLAUDE.md documentan la arquitectura modular y extensión futura.
- Todas las tareas tienen evidencia registrada y verdict pass.
- No queda código Express legacy en src/.

## Phases

### P1 — Bootstrap NestJS y módulos globales

> Reemplazar el bootstrap Express por NestJS con configuración por entorno y persistencia SQLite inyectable.

#### T1.1: Bootstrap NestJS y AppModule raíz

**Status**: done

**Description**: Instalar dependencias NestJS, configurar nest-cli.json y tsconfig con decoradores, crear main.ts, app.module.ts y bootstrap.ts compartido. Retirar el entrypoint Express legacy.

**Evidence**:
- Summary: NestJS bootstrap: main.ts, app.module.ts, bootstrap.ts, nest-cli.json, tsconfig decorators; Express legacy removed
- Validation: npm run build: exit 0
- Validation: grep: no express dependency in package.json
- Files changed: `package.json`, `nest-cli.json`, `src/main.ts`, `src/app.module.ts`, `src/bootstrap.ts`, `README.md`

**Verdict**: pass

---
#### T1.2: ConfigModule y DatabaseModule globales

**Status**: done

**Description**: Implementar AppConfigModule con @nestjs/config para PORT, NODE_ENV y DATABASE_PATH. Crear DatabaseModule global con provider DATABASE (node:sqlite) y ciclo de vida onModuleDestroy.

**Evidence**:
- Summary: AppConfigModule + global DatabaseModule with SQLite provider, lifecycle close, DATABASE token
- Validation: npm test tests/expense-repository.test.ts: 2 passed
- Validation: npm test tests/expenses.test.ts: persistence after restart passed
- Files changed: `src/config/config.module.ts`, `src/config/configuration.ts`, `src/database/database.module.ts`, `src/database/database.provider.ts`, `src/database/database.lifecycle.ts`, `.env.example`

**Verdict**: pass

---
### P2 — Errores, salud y documentación de arquitectura

> Preservar el contrato JSON de errores del baseline Express y documentar la arquitectura modular para agentes y futuros módulos.

#### T1.3: AppExceptionFilter y HealthModule

**Status**: done

**Description**: Implementar AppException con códigos NOT_FOUND, VALIDATION_ERROR, PERSISTENCE_UNAVAILABLE e INTERNAL_ERROR. Registrar AppExceptionFilter global. Crear HealthModule con GET /health.

**Evidence**:
- Summary: AppException + AppExceptionFilter global; HealthModule GET /health; tests migrated
- Validation: npm test tests/health.test.ts: 2 passed
- Validation: npm test tests/errors.test.ts: 2 passed
- Files changed: `src/common/exceptions/app.exception.ts`, `src/common/exceptions/app-exception.filter.ts`, `src/health/health.module.ts`, `src/health/health.controller.ts`, `tests/test-app.ts`, `tests/health.test.ts`, `tests/errors.test.ts`

**Verdict**: pass

---
#### T1.4: Documentar arquitectura modular en AGENTS.md

**Status**: done

**Description**: Crear AGENTS.md con mapa de módulos, capas (Controller → Service → Repository + domain), convenciones de extensión, ADRs y guía para nuevos módulos. Crear symlink CLAUDE.md → AGENTS.md.

**Evidence**:
- Summary: AGENTS.md architecture guide + CLAUDE.md symlink; README references NestJS and AGENTS.md
- Validation: test -L CLAUDE.md && test -f AGENTS.md: ok
- Validation: AGENTS.md documents modules, layers, ADRs, extension steps
- Files changed: `AGENTS.md`, `CLAUDE.md`, `README.md`

**Verdict**: pass

---

## Learnings

_No learnings recorded._

## Resolved Debt

_No debt resolved in this sprint._

## Recommendations for Sprint 2

_None recorded._
