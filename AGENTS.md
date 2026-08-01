# AGENTS.md — Tracking Bills

Guide for AI agents and contributors working on this repository.

## Project overview

**Tracking Bills** is a single-owner REST/JSON API to register, persist, and query personal expenses.

- **Runtime:** Node.js >= 20, NestJS 11
- **Persistence:** SQLite via `node:sqlite` (amounts stored as decimal text)
- **Tests:** Vitest + Supertest + `@nestjs/testing`
- **Docs:** Swagger UI at `/docs` (`@nestjs/swagger`)

## Architecture

We use a **modular monolith** with **layered feature modules**. This supports the current MVP and future modules (`Users`, `AI`, `Reports`, etc.) without a rewrite.

### Style

| Decision | Choice |
|----------|--------|
| Application style | Modular monolith |
| Framework | NestJS on Express adapter |
| Layering | Controller → Service → Repository + pure domain |
| Database | SQLite + repository pattern (no ORM) |
| Validation | Service-layer rules (contract parity with legacy API) |
| Errors | Global `AppExceptionFilter` → `{ error: { code, message } }` |
| Config | `@nestjs/config` (`PORT`, `NODE_ENV`, `DATABASE_PATH`) |
| OpenAPI | `@nestjs/swagger` decorators on DTOs/controllers |

### Module map

```
AppModule
├── AppConfigModule      (global env config)
├── DatabaseModule       (global SQLite provider)
├── HealthModule         (GET /health)
└── ExpensesModule       (POST/GET /expenses, GET /expenses/:id)
```

Future modules register in `AppModule.imports` only — do not couple features directly.

### Directory layout

```
src/
├── main.ts                 # bootstrap entry
├── app.module.ts           # root module
├── bootstrap.ts            # shared app config (filter, swagger)
├── config/
│   ├── config.module.ts
│   └── configuration.ts
├── common/
│   └── exceptions/
│       ├── app.exception.ts
│       └── app-exception.filter.ts
├── database/
│   ├── database.module.ts
│   ├── database.provider.ts
│   ├── database.lifecycle.ts
│   └── database.constants.ts   # DATABASE injection token
├── health/
│   ├── health.module.ts
│   └── health.controller.ts
└── expenses/
    ├── expenses.module.ts
    ├── expenses.controller.ts    # presentation (HTTP)
    ├── expenses.service.ts       # application (use cases)
    ├── dto/
    │   └── expense.dto.ts        # request/response + Swagger
    ├── domain/
    │   └── expense.ts            # pure business rules
    └── persistence/
        └── expense.repository.ts # SQLite access
```

### Layer responsibilities

| Layer | Location | Responsibility |
|-------|----------|----------------|
| **Presentation** | `*.controller.ts`, `dto/` | HTTP mapping, status codes, Swagger |
| **Application** | `*.service.ts` | Use-case orchestration, input validation |
| **Domain** | `domain/` | Pure rules: amounts, dates, category normalization |
| **Infrastructure** | `database/`, `persistence/` | SQLite connection and queries |
| **Cross-cutting** | `common/`, `config/`, `bootstrap.ts` | Errors, env, shared HTTP setup |

### Request flow

```
HTTP Request
  → Controller
  → Service (validation + use case)
  → Domain helpers (normalizeCategory, newExpense)
  → Repository
  → SQLite
  ← serialized JSON response
```

Errors bubble to `AppExceptionFilter` at any layer.

### Dependency injection

- `DATABASE` token → `DatabaseSync` instance (global module)
- `ExpenseRepository` → injected into `ExpensesService`
- `ExpensesService` → injected into `ExpensesController`
- `ExpensesService` is **exported** from `ExpensesModule` for future consumers (`ReportsModule`, `AiModule`)

### HTTP contract (do not break)

| Endpoint | Status | Notes |
|----------|--------|-------|
| `GET /health` | 200 | `{ status: "ok", timestamp }` |
| `POST /expenses` | 201 | Body: `{ date, amount, currency, category }` |
| `GET /expenses/:id` | 200 / 404 | |
| `GET /expenses` | 200 | Query: `page`, `limit`, `dateFrom`, `dateTo`, `category` |
| unknown route | 404 | `{ error: { code: "NOT_FOUND", ... } }` |
| invalid input | 422 | `{ error: { code: "VALIDATION_ERROR", ... } }` |
| DB failure | 503 | `{ error: { code: "PERSISTENCE_UNAVAILABLE", ... } }` |

Amounts are **always strings** in JSON and SQLite. Never use `number` for money.

### Adding a new feature module

```bash
nest g module users
nest g controller users
nest g service users
```

1. Create `src/<feature>/` with controller, service, dto, domain, persistence as needed.
2. Register `<Feature>Module` in `AppModule.imports`.
3. Export services other modules will consume.
4. Add Swagger `@ApiTags` and DTO decorators.
5. Add integration tests under `tests/` using `createTestApp()` from `tests/test-app.ts`.

### Testing

- **Integration tests:** `tests/test-app.ts` → `createTestApp({ databasePath? })`
- **Unit tests:** instantiate repositories/services directly with `:memory:` SQLite when appropriate
- **Isolation:** use temp directories for persistence/restart scenarios
- Always `await app.close()` in `afterEach`

### Commands

```bash
npm install
cp .env.example .env
npm run dev        # nest start --watch
npm run build
npm run start
npm test
```

Swagger: http://localhost:3000/docs

### Environment variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | HTTP port |
| `NODE_ENV` | `development` | `development` \| `production` \| `test` |
| `DATABASE_PATH` | `data/tracking-bills.sqlite` | SQLite file (`:memory:` in tests) |

### Out of scope (MVP)

- Authentication / multi-user
- File uploads
- ORM migration
- Microservices
- UI

### Kyro scope

Active migration scope: **`nestjs-migration`** (`.agents/kyro/scopes/nestjs-migration/`).

Previous completed scope: **`gastos-api`** (Express MVP — archived).

### Conventions for agents

1. Keep imports at the top of files (no inline imports).
2. Use exhaustive `switch` with `never` in default for union types.
3. Match existing module/layer boundaries — do not put SQL in controllers.
4. Preserve error codes and Spanish messages unless explicitly changing the contract.
5. Do not run build/lint/test unless the user asks.
6. Only commit when explicitly requested.

### ADRs (architecture decisions)

| ID | Decision |
|----|----------|
| ADR-001 | Incremental in-place migration (no separate `nest new` project folder) |
| ADR-002 | Keep SQLite + `node:sqlite`, no ORM |
| ADR-003 | Modular monolith: Controller → Service → Repository + domain |
| ADR-004 | Service-layer validation for exact legacy error contract |
| ADR-005 | `@nestjs/swagger` as OpenAPI source of truth (served at `/docs`) |
