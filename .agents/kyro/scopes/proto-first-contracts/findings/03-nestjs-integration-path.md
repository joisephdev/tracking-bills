# Finding 03 — NestJS integration path and the Swagger-decorator tension

**Severity:** high (design)

## Summary

Generated proto types are plain interfaces/classes without `@nestjs/swagger` decorators, while the current `/docs` pipeline (ADR-005) depends on decorated DTO classes. Adopting proto-first therefore requires choosing how `/docs` stays accurate: (a) keep thin decorated DTO classes that are type-checked against generated types (`implements`), or (b) generate the OpenAPI document from the protos (e.g. `protoc-gen-openapi` / gnostic or buf remote plugin) and serve it statically through Swagger UI.

## Affected files / modules

- `src/expenses/dto/expense.dto.ts`, `src/common/dto/error-response.dto.ts`, `src/health/health.controller.ts` — DTO layer to be re-derived from generated types.
- `src/expenses/expenses.service.ts`, `src/expenses/expenses.controller.ts` — signatures move to generated types.
- `src/bootstrap.ts` — Swagger setup changes if option (b) is chosen.

## User-visible behavior

`/docs`, `/docs/openapi.json`, `/docs/openapi.yaml` must keep describing the same endpoints and schemas.

## Recommendation

Phase the adoption: first messages-only (generated types replace hand-written interfaces; controllers/REST unchanged; option (a) keeps decorated DTOs as thin `implements`-checked shells). Then service definitions (`ExpensesService`, `HealthService` RPCs in proto). Finally move the OpenAPI source of truth to the protos (option (b)), superseding ADR-005 with a new ADR. Hybrid gRPC exposure via `@nestjs/microservices` + `@grpc/grpc-js` is optional and only justified when an internal consumer (Reports/AI module or another service) exists.

## Validation approach

Contract parity test comparing `/docs/openapi.json` schemas before/after each phase; existing Supertest suite green at every step.
