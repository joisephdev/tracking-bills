# Finding 04 — NestJS modular architecture adopted

**Severity:** info  
**Work type:** refactor

## Summary

The codebase now follows a modular monolith on NestJS 11:

- `AppModule` imports `AppConfigModule`, `DatabaseModule`, `HealthModule`, `ExpensesModule`
- Each feature uses Controller → Service → Repository + `domain/`
- Global `AppExceptionFilter` preserves JSON error contract
- Swagger via `@nestjs/swagger` at `/docs`
- Architecture documented in `AGENTS.md` (symlink `CLAUDE.md`)

## Affected files

- `src/main.ts`, `src/app.module.ts`, `src/bootstrap.ts`
- `src/config/`, `src/database/`, `src/common/`, `src/health/`, `src/expenses/`
- `tests/test-app.ts`, `AGENTS.md`, `CLAUDE.md`

## Recommendation

Future modules (`Users`, `AI`, `Reports`) should follow the same layout and register in `AppModule.imports` only.
