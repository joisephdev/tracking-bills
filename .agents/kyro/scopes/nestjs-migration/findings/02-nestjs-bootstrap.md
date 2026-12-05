# Finding 02 — NestJS bootstrap options

**Severity:** medium  
**Work type:** refactor

## Summary

NestJS is scaffolded with the CLI (`@nestjs/cli`). Official first steps:

```bash
npm i -g @nestjs/cli          # or: npx @nestjs/cli@latest
nest new project-name         # add --strict for stricter TS
npm run start:dev             # watch mode
```

For an existing repository, prefer **incremental in-place migration** rather than `nest new` in a subfolder: install `@nestjs/core`, `@nestjs/common`, `@nestjs/platform-express`, `@nestjs/config`, and restructure `src/` into modules while keeping the same root `package.json`.

## Recommendation

Sprint 1 should bootstrap Nest in the current repo, preserve `PORT` / `DATABASE_PATH` env vars, and remove Express-only wiring only after parity tests pass.
