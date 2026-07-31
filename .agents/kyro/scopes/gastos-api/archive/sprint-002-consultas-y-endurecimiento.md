---
title: 'gastos-api — Sprint 2: Consultas, validación y contrato verificable'
date: '2026-07-31'
scope: 'gastos-api'
sprint: 2
slug: 'consultas-y-endurecimiento'
outcome: 'shipped'
type: 'sprint-archive'
---

# Sprint 2: Consultas, validación y contrato verificable

> Closed: 2026-07-31
> Outcome: shipped

## Objective

Completar la consulta de gastos mediante listado REST/JSON con filtros, ordenamiento estable y paginación, y dejar el contrato documentado y verificado con pruebas de integración.

## Definition of Done

- GET /expenses lista gastos con orden estable, paginación y colección vacía válida.
- Los filtros por rango de fecha de ocurrencia y categoría están documentados, validados y probados.
- R3 tiene escenarios Kyro asociados y todas las tareas del sprint tienen criterios verificables.
- La suite completa y el build pasan desde un entorno limpio.
- Todas las tareas tienen evidencia ejecutada y pasan revisión independiente.
- No se implementaron UI, multiusuario, uploads ni capacidades financieras fuera del alcance.

## Phases

### P1 — Listado y filtros de gastos

> Exponer una colección de gastos consultable de forma determinista por fecha y categoría, reutilizando la persistencia y reglas del Sprint 1.

#### T2.1: Implementar listado de gastos

**Status**: done

**Description**: Implementar GET /expenses como colección REST/JSON con respuesta paginable, ordenamiento estable y metadatos suficientes para que un cliente sepa cuántos resultados recibió y cómo continuar.

**Evidence**:
- Summary: Se implementó GET /expenses paginado, con orden estable por fecha descendente e id ascendente, límites acotados y metadatos de continuación.
- Validation: npm test (15 pruebas aprobadas; listado con datos, colección vacía, límites y orden cubiertos)
- Validation: npm run build (tsc aprobado)
- Files changed: `src/expenses/expense-repository.ts`, `src/routes/expenses.ts`, `tests/expenses.test.ts`, `README.md`
- Notes: Una corrección de compilación ajustó el tipado del resultado de SQLite.

**Verdict**: pass

---
#### T2.2: Agregar filtros por fecha y categoría

**Status**: done

**Description**: Extender GET /expenses con filtros por fecha inicial/final y categoría normalizada, validando parámetros de consulta y aplicando los filtros en la persistencia sin romper la paginación ni el ordenamiento.

**Evidence**:
- Summary: Se añadieron filtros inclusivos dateFrom/dateTo y category normalizada a GET /expenses; se validan rangos y parámetros antes de consultar y se conserva orden y paginación.
- Validation: npm test (20 pruebas aprobadas; filtros individuales/combinados, sin coincidencias, rangos y paginación cubiertos)
- Validation: npm run build (tsc aprobado)
- Files changed: `src/expenses/expense-repository.ts`, `src/routes/expenses.ts`, `tests/expenses.test.ts`, `README.md`
- Notes: Una corrección vinculó explícitamente filtros opcionales como NULL en SQLite.

**Verdict**: pass

---
### P2 — Contrato, errores y regresión

> Asegurar que el endpoint de colección sea consumible, resistente a entradas inválidas y cubierto junto con los flujos existentes.

#### T2.3: Documentar y endurecer el contrato de consultas

**Status**: done

**Description**: Actualizar README y pruebas de contrato con rutas, parámetros, ejemplos, códigos de error y límites del MVP; revisar regresiones en salud, 404, creación y recuperación, y dejar la suite ejecutable desde un entorno limpio.

**Evidence**:
- Summary: Se completó el contrato documentado de consultas, se reforzó la comprobación de errores JSON y se verificaron regresiones, instalación limpia y exposición de datos sensibles.
- Validation: npm ci && npm test (instalación limpia; 20 pruebas aprobadas de salud, 404, creación, recuperación, listado y filtros)
- Validation: npm run build (tsc aprobado)
- Validation: rg de seguridad en src/tests/README (sin secretos, tokens ni stack traces expuestos; solo referencias documentales y aserciones)
- Validation: context-pack T2.3 (escenarios S1, S2, S4 y S5 asociados a R3 presentes y referenciados por la tarea)
- Files changed: `README.md`, `tests/expenses.test.ts`
- Notes: No se añadieron endpoints ni capacidades fuera del MVP.

**Verdict**: pass

---

## Learnings

- Los escenarios Kyro deben cubrir todos los requisitos activos; añadirlos durante la planificación evita observaciones semánticas al cierre.
- La suite de integración debe preservar regresiones de creación, recuperación, validación, listado y filtros al ampliar el contrato REST.

## Resolved Debt

_No debt resolved in this sprint._

## Recommendations for Sprint 3

- Antes de publicar la API fuera de un entorno local o privado, implementar autenticación/autorización, TLS, rate limiting y gestión de secretos.
