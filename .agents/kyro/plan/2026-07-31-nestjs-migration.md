---
docType: plan
date: 2026-07-31
slug: nestjs-migration
title: Migración de la API de gastos a NestJS
maturedFrom: gastos-api
agents: []
---

# Migración de la API de gastos a NestJS

## Core thesis

Migrar la API Express existente a NestJS preservando el contrato HTTP/JSON y la persistencia SQLite, para ganar estructura modular, inyección de dependencias y documentación OpenAPI generada desde el código sin romper el MVP entregado por `gastos-api`.

## Problem / Motivation

El scope `gastos-api` entregó una API funcional con Express manual. NestJS ofrece convenciones de módulos, pipes, filters, testing y Swagger que reducen el acoplamiento transporte-dominio y facilitan evolucionar la API hacia autenticación, validación declarativa y nuevos módulos.

La migración debe ser un refactor estructural: mismos endpoints, mismos errores, mismos datos persistidos.

## Current-state evidence

- **Evidencia:** la API Express expone `/health`, `/expenses`, `/expenses/:id` y `/docs` con OpenAPI manual. **Fuente:** código en `src/` y `openapi.yaml`. **Confianza:** alta.
- **Evidencia:** la persistencia usa SQLite (`node:sqlite`) con montos en texto decimal. **Fuente:** `src/persistence/database.ts`, `src/expenses/expense-repository.ts`. **Confianza:** alta.
- **Evidencia:** existen pruebas de integración con Vitest + Supertest que definen el contrato observable. **Fuente:** `tests/*.test.ts`. **Confianza:** alta.
- **Evidencia:** el scope `gastos-api` está cerrado y completado. **Fuente:** `.agents/kyro/scopes/gastos-api/sprint.json`. **Confianza:** alta.

## Architecture (target and implemented)

**Style:** modular monolith on NestJS 11.

```
AppModule
├── AppConfigModule      (@nestjs/config — global)
├── DatabaseModule       (SQLite provider — global)
├── HealthModule
└── ExpensesModule       (exports ExpensesService for future modules)
```

**Layers per feature:**

| Layer | Path | Role |
|-------|------|------|
| Presentation | `*.controller.ts`, `dto/` | HTTP, Swagger |
| Application | `*.service.ts` | Use cases, validation |
| Domain | `domain/` | Pure rules (amounts, categories) |
| Infrastructure | `persistence/`, `database/` | SQLite |

**Agent documentation:** [`AGENTS.md`](../../../AGENTS.md) (symlink [`CLAUDE.md`](../../../CLAUDE.md)).

**ADRs:** ADR-001 in-place migration · ADR-002 SQLite · ADR-003 modular layers · ADR-004 service validation · ADR-005 Swagger from code · ADR-006 AGENTS.md

## NestJS — instalación y comandos base

Documentación oficial: [nestjs.com](https://nestjs.com/) · [First steps](https://docs.nestjs.com/first-steps)

### Requisitos

- Node.js >= 20

### Crear proyecto nuevo (referencia)

```bash
# CLI global (opcional)
npm i -g @nestjs/cli

# Alternativa sin instalar global
npx @nestjs/cli@latest new project-name

# TypeScript estricto
nest new project-name --strict

# Desarrollo con recarga
cd project-name
npm run start:dev

# Producción
npm run build
npm run start:prod
```

### Comandos CLI útiles

```bash
nest --help
nest generate --help

nest generate module expenses    # nest g mo expenses
nest generate controller health  # nest g co health
nest generate service expenses   # nest g s expenses
```

### Swagger en NestJS

```bash
npm install --save @nestjs/swagger
```

Configurar en `main.ts` con `DocumentBuilder` y `SwaggerModule.setup('docs', app, document)`.

### Estrategia para este repositorio

No usar `nest new` como raíz final. En su lugar:

1. Instalar `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`, `@nestjs/config`, `@nestjs/swagger`.
2. Crear `AppModule`, `HealthModule`, `ExpensesModule`, exception filters y config module.
3. Portar dominio y repositorio como providers.
4. Adaptar tests a `@nestjs/testing`.
5. Eliminar bootstrap Express (`src/app.ts`, rutas manuales, `swagger-ui-express`) tras paridad.

## What success looks like

- Mismos endpoints y respuestas que el baseline Express.
- Swagger generado desde decoradores Nest en `/docs`.
- Pruebas de integración verdes con `@nestjs/testing`.
- Código Express legacy retirado al cerrar el scope.

## Product laws / invariants (heredadas de gastos-api)

- Montos decimales exactos en texto; nunca float.
- Categorías normalizadas (`es-ES`, trim, espacios colapsados).
- Creación atómica; errores JSON estables.
- Single-owner; sin autenticación en esta migración.

## Roadmap Kyro

| Sprint | Objetivo |
|--------|----------|
| 1 — bootstrap-nestjs | Fundación Nest: config, health, filters, módulos base, arranque local |
| 2 — paridad-dominio-y-contrato | Gastos, SQLite, Swagger, tests, retiro de Express |
