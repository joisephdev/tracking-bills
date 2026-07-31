# Finding 01 — Contract is fragmented across TypeScript with no canonical schema

**Severity:** high (structural)

## Summary

No `.proto` file exists in the repository or the surrounding `synapsync-labs` workspace. The API contract lives in at least four hand-written, partially duplicated TypeScript definitions plus Swagger decorators, with the integration tests acting as the only executable contract.

## Affected files / modules

- `src/expenses/dto/expense.dto.ts` — `CreateExpenseDto`, `ExpenseResponseDto`, `ExpenseListResponseDto`, `ListExpensesQueryDto` (hand-written + `@ApiProperty`).
- `src/expenses/domain/expense.ts` — `Expense`, `NewExpense` (field drift: `occurredAt` vs DTO `date`).
- `src/expenses/expenses.service.ts` — `SerializedExpense`, `ExpenseListResult` (third definition of the same concept).
- `src/common/dto/error-response.dto.ts` + `src/common/exceptions/app.exception.ts` — error code enum duplicated (`AppErrorCode` union vs `@ApiProperty enum`).
- `src/health/health.controller.ts` — inline `HealthResponseDto`.
- `bootstrap.ts` — OpenAPI generated from decorators (ADR-005 declares this the source of truth).

## User-visible behavior

None today, but any drift between these definitions silently changes the public JSON contract without a schema-level failure.

## Recommendation

Introduce `proto/tracking_bills/v1/` as the single source of truth: `common/error.proto`, `common/pagination.proto`, `health/health.proto`, `expenses/expense.proto` (+ service definitions). Every message currently expressed in TS must have exactly one proto counterpart; TS types become generated artifacts.

## Validation approach

Grep gate: no hand-written interface/class may redefine a proto message. Existing integration tests (`tests/*.test.ts`) remain the behavioral regression net and must pass unchanged.
