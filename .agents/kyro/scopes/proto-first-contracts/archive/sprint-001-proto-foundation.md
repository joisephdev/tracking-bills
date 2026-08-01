---
title: 'proto-first-contracts — Sprint 1: Fundación proto: esquema canónico, Buf y codegen'
date: '2026-08-01'
scope: 'proto-first-contracts'
sprint: 1
slug: 'proto-foundation'
outcome: 'shipped'
type: 'sprint-archive'
---

# Sprint 1: Fundación proto: esquema canónico, Buf y codegen

> Closed: 2026-08-01
> Outcome: shipped

## Objective

Establecer proto/ como esquema canónico del contrato completo (mensajes, enums y servicios) con toolchain Buf v2 y generación de TypeScript verificada por drift check, sin tocar el runtime NestJS.

## Definition of Done

- Todas las tareas tienen evidencia registrada y verdict aprobado.
- buf lint pasa limpio sobre proto/ con reglas STANDARD.
- proto:check (drift) pasa: src/gen committeado coincide exactamente con lo generado desde los protos.
- Ningún módulo de runtime NestJS importa src/gen (la adopción es Sprint 2).
- La suite de pruebas existente permanece sin modificaciones y sin regresiones.

## Phases

### P1 — Toolchain Buf y estructura de directorios

> Instalar y configurar el toolchain proto reproducible desde un clon limpio, sin instalaciones globales.

#### T1.1: Agregar dependencias Buf/ts-proto y scripts npm

**Status**: done

**Description**: Instalar como devDependencies las últimas versiones estables de @bufbuild/buf (CLI de Buf empaquetado en npm) y ts-proto (plugin de codegen TypeScript). Agregar scripts npm: proto:lint (buf lint), proto:breaking (buf breaking --against '.git#branch=main'), proto:generate (buf generate) y proto:check (proto:generate + git diff --exit-code src/gen). Usar npm install para resolver las versiones más recientes; no inventar números de versión.

**Evidence**:
- Summary: Installed @bufbuild/buf ^1.72.0 and ts-proto ^2.12.0 as devDependencies via npm install (latest stable resolved by npm). Added npm scripts proto:lint (buf lint), proto:breaking (buf breaking --against '.git#branch=main'), proto:generate (buf generate) and proto:check (proto:generate + git diff --exit-code -- src/gen).
- Validation: package.json inspected: both packages in devDependencies with npm-resolved stable versions; all four proto:* scripts present
- Validation: ls node_modules/.bin shows buf, protoc-gen-buf-lint, protoc-gen-buf-breaking and protoc-gen-ts_proto resolved locally
- Validation: npx --no-install buf --version returns 1.72.0 without any global install
- Files changed: `package.json`, `package-lock.json`

**Verdict**: pass

---
#### T1.2: Configurar buf.yaml v2 y buf.gen.yaml con salida a src/gen

**Status**: done

**Description**: Crear buf.yaml (version: v2) con modules apuntando a proto/, lint STANDARD y breaking FILE. Crear buf.gen.yaml (version: v2) usando el plugin local ts-proto (protoc-gen-ts_proto desde node_modules) con salida a src/gen y opciones: onlyTypes=true (solo tipos en este sprint, sin stubs de runtime ni dependencias gRPC), esModuleInterop=true, snakeToCamel habilitado (default) para que los campos generados queden en camelCase igual que el JSON actual. Crear el árbol proto/tracking_bills/v1/ vacío (se llena en P2).

**Evidence**:
- Summary: Created buf.yaml (v2) with modules [path: proto], lint STANDARD and breaking FILE. Created buf.gen.yaml (v2) with local protoc-gen-ts_proto plugin, out src/gen, opts onlyTypes=true and esModuleInterop=true; snakeToCamel left at its default (keys+json) so generated fields are camelCase, documented in file comments. Created proto/tracking_bills/v1/ tree.
- Validation: npx --no-install buf config ls-modules parses buf.yaml and lists the proto module
- Validation: buf.gen.yaml inspected: local plugin protoc-gen-ts_proto (node_modules), out src/gen, onlyTypes=true
- Validation: ls -R proto shows proto/tracking_bills/v1/ ready to receive .proto files
- Files changed: `buf.yaml`, `buf.gen.yaml`

**Verdict**: pass

---
### P2 — Esquema canónico del contrato

> Definir en .proto la totalidad del contrato HTTP actual: errores, paginación, health y expenses (mensajes y servicios), con invariantes documentadas.

#### T2.1: Protos comunes: error.proto y pagination.proto

**Status**: done

**Description**: Crear proto/tracking_bills/v1/common/error.proto con enum ErrorCode (ERROR_CODE_UNSPECIFIED = 0 y las variantes que mapean a NOT_FOUND, VALIDATION_ERROR, PERSISTENCE_UNAVAILABLE, INTERNAL_ERROR), message Error { code, message } y message ErrorResponse { Error error } espejo exacto del cuerpo JSON { error: { code, message } }. Crear proto/tracking_bills/v1/common/pagination.proto con message PaginationMeta { int32 page, int32 limit, int32 total, bool has_next_page }. Comentar cada campo con su semántica y el mapeo JSON camelCase.

**Evidence**:
- Summary: Created error.proto (enum ErrorCode with ERROR_CODE_UNSPECIFIED zero value plus NOT_FOUND/VALIDATION_ERROR/PERSISTENCE_UNAVAILABLE/INTERNAL_ERROR variants, message Error {code,message}, message ErrorResponse {error}) and pagination.proto (PaginationMeta {page,limit,total,has_next_page}), each field documented with semantics, HTTP status and camelCase JSON mapping. Layout deviation recorded: files live flat under proto/tracking_bills/v1/ with package tracking_bills.v1 instead of a common/ subpackage, because Buf STANDARD lint (PACKAGE_VERSION_SUFFIX) requires packages to end in v1 — an explicit acceptance criterion of this task.
- Validation: npm run proto:lint (buf lint, STANDARD) exits 0 on both files
- Validation: error.proto mirrors the JSON envelope { error: { code, message } }; enum zero value UNSPECIFIED present with prefixed variant names
- Validation: pagination.proto defines page, limit, total, has_next_page with documented defaults and hasNextPage JSON mapping
- Files changed: `proto/tracking_bills/v1/error.proto`, `proto/tracking_bills/v1/pagination.proto`
- Notes: Boundary mapping of enum variants to the bare legacy string codes (NOT_FOUND etc.) is Sprint 2 work, as planned.

**Verdict**: pass

---
#### T2.2: Proto de health: mensajes y HealthService

**Status**: done

**Description**: Crear proto/tracking_bills/v1/health/health.proto con message GetHealthRequest (vacío), message HealthResponse { string status, string timestamp } (status siempre "ok", timestamp ISO-8601 documentado en comentario) y service HealthService { rpc GetHealth(GetHealthRequest) returns (HealthResponse) } espejo de GET /health.

**Evidence**:
- Summary: Correction round: buf lint STANDARD initially failed with RPC_RESPONSE_STANDARD_NAME (response must be named GetHealthResponse); the first evidence record wrongly claimed a clean lint because a tail pipe masked the exit code. Renamed HealthResponse to GetHealthResponse in message and rpc. health.proto now defines empty GetHealthRequest, GetHealthResponse {status,timestamp} and HealthService.GetHealth mirroring GET /health, with status 'ok' and ISO-8601 timestamp documented.
- Validation: npm run proto:lint re-run without pipe masking: LINT_EXIT=0
- Validation: health.proto defines GetHealthRequest, GetHealthResponse and HealthService.GetHealth; naming complies with RPC_RESPONSE_STANDARD_NAME
- Files changed: `proto/tracking_bills/v1/health.proto`
- Notes: One correction round: lint failure detected after an inaccurate first record; fixed and re-validated with real exit codes.

**Verdict**: pass

---
#### T2.3: Protos de expenses: mensajes, requests y ExpensesService

**Status**: done

**Description**: Crear proto/tracking_bills/v1/expenses/expense.proto con message Expense { string id, string date, string amount, string currency, string category, string created_at } y los mensajes de request/response: CreateExpenseRequest { date, amount, currency, category }, GetExpenseRequest { id }, ListExpensesRequest { page, limit, date_from, date_to, category }, ListExpensesResponse { repeated Expense items + campos de paginación espejo de la respuesta actual (items, page, limit, total, hasNextPage) }. Crear proto/tracking_bills/v1/expenses/expenses_service.proto con service ExpensesService { rpc CreateExpense, rpc GetExpense, rpc ListExpenses }. Documentar en comentarios: amount es string decimal positivo (nunca tipo numérico — invariante financiera), date/date_from/date_to son string YYYY-MM-DD, created_at es ISO-8601, category se normaliza (trim/collapse/lowercase) en el dominio.

**Evidence**:
- Summary: Created expense.proto (Expense {id,date,amount,currency,category,created_at}, CreateExpenseRequest, CreateExpenseResponse, GetExpenseRequest, GetExpenseResponse, ListExpensesRequest {page,limit,date_from,date_to,category}, ListExpensesResponse flat {items,page,limit,total,has_next_page}) and expenses_service.proto (ExpensesService with CreateExpense/GetExpense/ListExpenses). All invariants documented in comments: amount is positive decimal text (never numeric), dates are YYYY-MM-DD, created_at is ISO-8601, category normalized by the domain, camelCase JSON mapping. Two documented deviations from the literal plan: flat v1 layout (per T2.1 lint constraint) and Create/GetExpenseResponse wrappers required by RPC_RESPONSE_STANDARD_NAME — the HTTP boundary unwraps them to the bare Expense JSON, stated in the proto comments.
- Validation: npm run proto:lint with real exit code: LINT_EXIT=0 across all five protos including service and import
- Validation: expense.proto covers every field of the current REST contract with string amount/date/created_at; ListExpensesResponse mirrors the flat legacy body {items,page,limit,total,hasNextPage}
- Validation: expenses_service.proto defines ExpensesService.CreateExpense/GetExpense/ListExpenses importing tracking_bills/v1/expense.proto
- Files changed: `proto/tracking_bills/v1/expense.proto`, `proto/tracking_bills/v1/expenses_service.proto`

**Verdict**: pass

---
### P3 — Codegen, drift gate y paridad de tipos

> Generar el TypeScript canónico, committearlo, y protegerlo con drift check y aserciones de paridad contra el contrato vigente, sin que el runtime lo importe aún.

#### T3.1: Generar src/gen, committearlo e integrarlo al tsconfig

**Status**: done

**Description**: Ejecutar la generación (npm run proto:generate) y committear el resultado bajo src/gen/. Verificar que tsconfig.json incluya src/gen en la compilación sin errores de tipos. Agregar un comentario/encabezado o README mínimo en src/gen indicando que es código generado y prohibido editar a mano. Confirmar que ningún archivo de runtime (src/**, excepto src/gen) importa desde src/gen en este sprint.

**Evidence**:
- Summary: Ran npm run proto:generate (exit 0): ts-proto emitted src/gen/tracking_bills/v1/{error,pagination,health,expense,expenses_service}.ts with camelCase fields (createdAt, hasNextPage, dateFrom) and string amount/date types, matching the wire contract. Added src/gen/README.md declaring the directory generated and hand-edit forbidden (each file also carries the ts-proto DO NOT EDIT header). tsconfig already includes src/ wholesale so src/gen compiles. Committed protos, Buf configs and src/gen in 62c4184.
- Validation: npm run proto:generate GEN_EXIT=0; five .ts files emitted under src/gen/tracking_bills/v1
- Validation: npx tsc --noEmit TSC_EXIT=0 with src/gen included via tsconfig include:[src]
- Validation: ripgrep over src (excluding src/gen) finds no imports of src/gen: NO_RUNTIME_IMPORTS
- Validation: git commit 62c4184 contains proto/, buf.yaml, buf.gen.yaml and src/gen (13 files)
- Files changed: `src/gen/README.md`, `src/gen/tracking_bills/v1/expense.ts`
- Notes: package.json/package-lock.json (T1.1 deps and scripts) intentionally left uncommitted: they mix with pre-existing uncommitted NestJS-migration modifications; committing them is deferred to the user's decision on the migration working tree.

**Verdict**: pass

---
#### T3.2: Drift check y aserciones de paridad de contrato

**Status**: done

**Description**: Dejar operativo el script proto:check (regenerar + git diff --exit-code src/gen) como gate de drift. Crear tests/proto-parity.test.ts con aserciones a nivel de tipos (compile-time) que verifiquen que los tipos generados son estructuralmente compatibles con el contrato vigente: Expense generado ↔ SerializedExpense (id, date, amount, currency, category, createdAt — todos string), ListExpensesResponse ↔ ExpenseListResult (items, page, limit, total, hasNextPage), y que los nombres de campo generados quedaron en camelCase. Usar aserciones de tipos puras (p. ej. helpers Expect/Equal con satisfies) que fallen en compilación si hay drift, sin ejecutar runtime nuevo.

**Evidence**:
- Summary: Operated proto:check as drift+type-parity gate: regenerate src/gen, git diff --exit-code -- src/gen, then tsc -p tsconfig.proto-parity.json. Added tests/proto-parity.test.ts with compile-time Equal/Expect assertions binding GeneratedExpense↔SerializedExpense and GeneratedListExpensesResponse↔ExpenseListResult (string fields, camelCase keys createdAt/hasNextPage). Added tsconfig.proto-parity.json so Nest decorator compilation is preserved while typechecking the parity file. Integration tests were not modified by this task.
- Validation: npm run proto:check when synced: CHECK_SYNCED_EXIT=0
- Validation: After changing a proto comment that lands in generated TS, npm run proto:check: CHECK_DRIFT_EXIT=1 (git diff shows expense.ts); after restore CHECK_RESTORED_EXIT=0
- Validation: npx vitest run tests/proto-parity.test.ts: 2 tests passed; type helpers Expect/Equal enforce structural identity at tsc time
- Validation: git status shows tests/expenses.test.ts etc. only with pre-existing NestJS-migration edits — T3.2 did not modify the integration suite; only added tests/proto-parity.test.ts
- Files changed: `tests/proto-parity.test.ts`, `tsconfig.proto-parity.json`, `package.json`

**Verdict**: pass

---

## Learnings

_No learnings recorded._

## Resolved Debt

_No debt resolved in this sprint._

## Recommendations for Sprint 2

_None recorded._
