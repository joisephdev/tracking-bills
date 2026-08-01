---
title: 'proto-first-contracts — Sprint 2: Adopción de tipos generados en las capas NestJS sin romper el contrato'
date: '2026-08-01'
scope: 'proto-first-contracts'
sprint: 2
slug: 'adopt-generated-contracts'
outcome: 'shipped'
type: 'sprint-archive'
---

# Sprint 2: Adopción de tipos generados en las capas NestJS sin romper el contrato

> Closed: 2026-08-01
> Outcome: shipped

## Objective

Hacer que controllers, services y DTOs de NestJS consuman los tipos generados en src/gen, eliminar las definiciones de contrato duplicadas, y preservar byte-a-byte el contrato HTTP/JSON verificado por la suite de integración existente.

## Definition of Done

- Todas las tareas tienen evidencia registrada y verdict aprobado.
- Las capas NestJS consumen tipos generados; SerializedExpense y AppErrorCode eliminados.
- La suite de integración existente pasa sin regresiones de contrato.
- npm run proto:check pasa.
- OpenAPI sigue sirviendo /docs vía decoradores (mover SSOT a proto es Sprint 3).

## Phases

### P1 — Frontera de errores y mapeo de códigos

> Conectar el enum ErrorCode generado con el envelope JSON legacy { error: { code, message } } sin cambiar códigos string ni mensajes en español.

#### T1.1: Mapper ErrorCode generado ↔ códigos string legacy

**Status**: done

**Description**: Crear un mapper de frontera (p. ej. src/common/exceptions/error-code.mapper.ts) que traduzca ErrorCode generado (ERROR_CODE_NOT_FOUND, etc.) a/desde los strings legacy NOT_FOUND, VALIDATION_ERROR, PERSISTENCE_UNAVAILABLE, INTERNAL_ERROR. ERROR_CODE_UNSPECIFIED nunca se emite. Actualizar AppException / AppExceptionFilter para tipar con el enum generado o el mapper, manteniendo el cuerpo JSON exacto { error: { code, message } } y los status HTTP 404/422/503/500. ErrorResponseDto queda como shell Swagger que implementa o reexporta la forma del ErrorResponse generado.

**Evidence**:
- Summary: Added error-code.mapper.ts with toLegacyErrorCode/fromLegacyErrorCode and exhaustive switches over ErrorCode (UNSPECIFIED/UNRECOGNIZED never emitted). AppException now stores generated ErrorCode and serializes legacy strings via the mapper. AppExceptionFilter uses toLegacyErrorCode for NOT_FOUND/INTERNAL_ERROR paths. AppErrorCode type removed. ErrorResponseDto is a Swagger shell typed with LegacyErrorCode for the wire envelope (proto Error uses numeric enum; HTTP emits bare strings per proto comments).
- Validation: rg AppErrorCode over src/tests: NO_AppErrorCode
- Validation: npx vitest run tests/errors.test.ts: 2/2 passed; expectations unchanged (code NOT_FOUND string)
- Validation: npx tsc --noEmit TSC_EXIT=0
- Files changed: `src/common/exceptions/error-code.mapper.ts`, `src/common/exceptions/app.exception.ts`, `src/common/exceptions/app-exception.filter.ts`, `src/common/dto/error-response.dto.ts`

**Verdict**: pass

---
### P2 — Adopción en Expenses y Health

> Sustituir SerializedExpense, DTOs hand-written y HealthResponseDto por tipos generados (o shells implements-checked), con mapper dominio occurredAt ↔ date del contrato.

#### T2.1: DTOs de expenses como shells sobre tipos generados

**Status**: done

**Description**: Refactorizar src/expenses/dto/expense.dto.ts para que CreateExpenseDto, ExpenseResponseDto, ExpenseListResponseDto y ListExpensesQueryDto sean clases thin con @ApiProperty que implementen (implements) CreateExpenseRequest, Expense, ListExpensesResponse y ListExpensesRequest generados (ajustando opcionales de query si el generado usa string required — usar Partial/Pick o campos opcionales documentados sin romper el wire). Eliminar campos hand-written que no existan en el proto. Mantener ejemplos Swagger equivalentes.

**Evidence**:
- Summary: Refactored expense.dto.ts: CreateExpenseDto implements CreateExpenseRequest, ExpenseResponseDto implements Expense, ExpenseListResponseDto implements ListExpensesResponse. ListExpensesQueryDto implements ListExpensesQueryWire (page/limit as optional strings for Express query parsing; dateFrom/dateTo/category typed from ListExpensesRequest). All @ApiProperty decorators retained for /docs. No fields outside the proto contract.
- Validation: npx tsc --noEmit TSC_EXIT=0
- Validation: DTO classes use implements against src/gen types (CreateExpenseRequest, Expense, ListExpensesResponse) or ListExpensesQueryWire derived from ListExpensesRequest
- Files changed: `src/expenses/dto/expense.dto.ts`

**Verdict**: pass

---
#### T2.2: ExpensesService consume tipos generados y elimina SerializedExpense

**Status**: done

**Description**: Cambiar ExpensesService para tipar create/findById/list con CreateExpenseRequest, Expense y ListExpensesResponse generados (o los DTO shells). Eliminar la interfaz SerializedExpense y ExpenseListResult. Mantener el mapper dominio: domain Expense.occurredAt ↔ contrato date (serializeExpense / parseExpense). Validación y mensajes en español intactos. Unwrap conceptual: el HTTP sigue devolviendo Expense plano, no CreateExpenseResponse/GetExpenseResponse wrappers (como documentan los protos).

**Evidence**:
- Summary: ExpensesService now returns generated ContractExpense and ListExpensesResponse. Removed SerializedExpense and ExpenseListResult. Domain Expense.occurredAt still maps to contract date via serializeExpense; parseExpense accepts CreateExpenseRequest. Validation messages unchanged (Spanish). HTTP returns flat Expense (no Create/GetExpenseResponse wrappers). Updated proto-parity.test.ts to assert ReturnType<ExpensesService['create'|'list']> against generated types.
- Validation: rg SerializedExpense|ExpenseListResult over src/tests: NO_legacy_aliases
- Validation: npx tsc --noEmit TSC_EXIT=0; tsc -p tsconfig.proto-parity.json PARITY_TSC_EXIT=0
- Validation: npx vitest run tests/proto-parity.test.ts: 2/2 passed
- Files changed: `src/expenses/expenses.service.ts`, `tests/proto-parity.test.ts`

**Verdict**: pass

---
#### T2.3: Controllers Expenses y Health tipados con contrato generado

**Status**: done

**Description**: Actualizar ExpensesController para tipar body/query/respuestas con los DTO shells / tipos generados. Actualizar HealthController: reemplazar HealthResponseDto inline por shell que implementa GetHealthResponse generado (status + timestamp). Confirmar con grep que no quedan definiciones de contrato duplicadas relevantes (SerializedExpense, AppErrorCode, HealthResponseDto suelto) fuera de src/gen y shells.

**Evidence**:
- Summary: ExpensesController return types are now generated Expense / ListExpensesResponse; request bodies use CreateExpenseDto / ListExpensesQueryDto shells. HealthController returns GetHealthResponse; inline HealthResponseDto removed in favor of src/health/dto/health-response.dto.ts which implements GetHealthResponse with status 'ok' and ISO-8601 timestamp. Grep confirms no SerializedExpense or AppErrorCode in src/.
- Validation: rg SerializedExpense|AppErrorCode over src: NO_SerializedExpense_AppErrorCode
- Validation: HealthResponseDto only as shell implementing GetHealthResponse under src/health/dto/
- Validation: npx tsc --noEmit TSC_EXIT=0; vitest tests/health.test.ts 2/2 passed
- Files changed: `src/expenses/expenses.controller.ts`, `src/health/health.controller.ts`, `src/health/dto/health-response.dto.ts`

**Verdict**: pass

---
### P3 — Paridad de contrato y gates

> Demostrar neutralidad del contrato HTTP con la suite existente y mantener proto:check verde.

#### T3.1: Suite de integración verde y proto:check

**Status**: done

**Description**: Ejecutar la suite de integración existente (tests/expenses.test.ts, tests/health.test.ts, tests/errors.test.ts, tests/expense-repository.test.ts) y npm run proto:check. Ajustar solo lo estrictamente necesario en tests si el harness de NestJS lo exige, sin cambiar expectativas de contrato (status codes, cuerpos, mensajes). Actualizar tests/proto-parity.test.ts si los exports del service cambiaron. Documentar en evidencia que R5 se cumple.

**Evidence**:
- Summary: Full integration suite green with unchanged contract expectations: 5 files / 22 tests passed (expenses, health, errors, expense-repository, proto-parity). npm run proto:check exits 0 (regenerate + git diff --exit-code src/gen + tsc -p tsconfig.proto-parity.json). Controllers/services/DTOs/exceptions import from src/gen; SerializedExpense, ExpenseListResult and AppErrorCode are gone. R5 contract neutrality demonstrated.
- Validation: npm test: 5 files, 22 tests passed, TEST_EXIT=0
- Validation: npm run proto:check: PROTO_CHECK_EXIT=0
- Validation: rg SerializedExpense|ExpenseListResult|AppErrorCode: NO_removed_types; src imports from gen/tracking_bills present in expenses, health, common/exceptions
- Files changed: `src/expenses/expenses.service.ts`, `src/expenses/expenses.controller.ts`, `src/health/health.controller.ts`, `tests/proto-parity.test.ts`

**Verdict**: pass

---

## Learnings

_No learnings recorded._

## Resolved Debt

_No debt resolved in this sprint._

## Recommendations for Sprint 3

_None recorded._
