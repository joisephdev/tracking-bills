# Finding 02 — Toolchain: Buf v2 + TypeScript codegen

**Severity:** medium (decision)

## Summary

The project has no protobuf tooling. The recommended stack is Buf (v2 config) for lint/breaking/generation orchestration, plus a TypeScript codegen plugin. Two viable codegen options: `ts-proto` (plain interfaces, NestJS-friendly options) or `@bufbuild/protobuf` + `protoc-gen-es` (Buf's own ESM-first runtime). `ts-proto` has explicit NestJS support flags (`nestJs=true`) and produces types that map directly onto the existing service/controller signatures.

## Affected files / modules

- New: `proto/` tree, `buf.yaml` (v2, `STANDARD` lint, `FILE` breaking), `buf.gen.yaml`, generated output dir (proposed `src/gen/`).
- `package.json` — new devDependencies and scripts (`proto:lint`, `proto:breaking`, `proto:generate`).

## User-visible behavior

None directly; developer workflow gains deterministic codegen and automatic breaking-change detection (`buf breaking --against '.git#branch=main'`).

## Recommendation

- Buf CLI as a pinned devDependency (`@bufbuild/buf`) so no global install is required.
- `ts-proto` with options tuned for this codebase (string-based `date`/`amount` fields are natural since proto uses `string`).
- Generated code committed to the repo (small surface, keeps `npm install && npm test` self-contained, and lets `buf breaking` + a drift check in CI catch stale generation).

## Validation approach

`buf lint` and `buf generate` run clean from a fresh clone; a drift check (`buf generate` + `git diff --exit-code src/gen`) proves generated code matches the protos.
