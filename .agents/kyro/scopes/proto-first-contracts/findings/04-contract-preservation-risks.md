# Finding 04 — Contract-preservation invariants and documentation debt

**Severity:** high (risk)

## Summary

The proto schema must encode the product's invariants explicitly, otherwise codegen defaults will break the public contract: monetary amounts are decimal **strings** (never numeric types), dates are `YYYY-MM-DD` strings, timestamps are ISO-8601 strings, error bodies are `{ error: { code, message } }` with Spanish messages, and list responses carry `page/limit/total/hasNextPage`. JSON field names are camelCase while proto convention is snake_case — the codegen JSON mapping (proto3 JSON uses lowerCamelCase by default) must be verified against the exact current wire format.

## Affected files / modules

- `proto/` message design (string `amount`, string `date`, `ErrorCode` enum, pagination message).
- `tests/*.test.ts` — the executable contract; must pass byte-for-byte on JSON bodies.
- `AGENTS.md` / `CLAUDE.md`, `README.md` — architecture docs currently state "Swagger decorators are the OpenAPI source of truth" and do not mention proto at all.
- `sprint.json` ADRs — ADR-0005 (Swagger from code) needs superseding.

## User-visible behavior

Any deviation (e.g. `amount` as double, `created_at` instead of `createdAt` in JSON) is a breaking change for existing clients.

## Recommendation

- Model `amount` and `date` as `string` with proto comments stating the format contract.
- Reserve enum zero values per proto3 (`ERROR_CODE_UNSPECIFIED`) while mapping to the existing four codes at the boundary.
- Add a new ADR (proto = SSOT, supersedes ADR-0005) and update AGENTS.md with the proto-first workflow (edit proto → buf lint → buf generate → implement).

## Validation approach

Full integration suite unchanged and green; explicit test asserting JSON field casing and string amounts survives the migration.
