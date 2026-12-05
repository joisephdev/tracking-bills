# Finding 01 — Express baseline and migration surface

**Severity:** info  
**Work type:** refactor

## Summary

The API is a small Express 5 application with manual routing, a SQLite repository, Vitest integration tests, and a hand-maintained `openapi.yaml` served via `swagger-ui-express`.

## Affected files

- `src/app.ts`, `src/index.ts`, `src/routes/*`
- `src/expenses/*`, `src/persistence/database.ts`
- `src/errors.ts`, `src/config.ts`
- `tests/*.test.ts`, `openapi.yaml`

## Recommendation

Treat the HTTP contract and persistence semantics as the behavioral baseline. NestJS should replace the transport and application structure without changing endpoint paths, status codes, JSON shapes, or SQLite schema.
