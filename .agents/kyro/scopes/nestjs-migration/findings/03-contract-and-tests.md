# Finding 03 — Contract parity and test migration

**Severity:** high  
**Work type:** refactor

## Summary

Existing integration tests (`supertest` + `createApp`) and `openapi.yaml` define the external contract. Migration succeeds only if all current tests pass against the Nest bootstrap and error payloads remain identical (`NOT_FOUND`, `VALIDATION_ERROR`, `PERSISTENCE_UNAVAILABLE`, `INTERNAL_ERROR`).

## Recommendation

- Port tests to `@nestjs/testing` with `Test.createTestingModule`.
- Replace manual Swagger setup with `@nestjs/swagger` (`DocumentBuilder`, decorators on DTOs).
- Keep decimal amounts as `string` in DTOs and persistence.
