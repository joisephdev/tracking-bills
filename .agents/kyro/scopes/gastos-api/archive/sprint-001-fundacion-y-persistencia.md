---
title: 'gastos-api — Sprint 1: Fundación del servicio y persistencia de gastos'
date: '2026-07-31'
scope: 'gastos-api'
sprint: 1
slug: 'fundacion-y-persistencia'
outcome: 'shipped'
type: 'sprint-archive'
---

# Sprint 1: Fundación del servicio y persistencia de gastos

> Closed: 2026-07-31
> Outcome: shipped

## Objective

Dejar ejecutable la API REST/JSON con un modelo de gasto validado, persistencia durable y creación/recuperación verificadas.

## Definition of Done

- El servicio y la persistencia pueden levantarse desde un entorno limpio con instrucciones documentadas.
- El flujo POST de creación y GET por ID cumple el contrato REST/JSON y sus errores están cubiertos.
- Los montos usan precisión decimal exacta y los datos sobreviven al reinicio del servicio.
- Todas las tareas del sprint tienen evidencia ejecutada y pasan revisión independiente.
- No se implementaron UI, multiusuario ni adjuntos.

## Phases

### P1 — Fundación del servicio y contrato base

> Establecer un servicio ejecutable, configuración local y convenciones HTTP/JSON que permitan implementar el dominio sin acoplarlo a una futura UI.

#### T1.1: Inicializar servicio REST/JSON y contrato base

**Status**: done

**Description**: Crear la base ejecutable del servicio, configuración por entorno, endpoint de salud, manejo de rutas inexistentes y documentación mínima de las convenciones HTTP/JSON. Elegir el framework/runtime apropiado para el repositorio vacío sin ampliar el alcance del dominio.

**Evidence**:
- Summary: Servicio REST/JSON base implementado con TypeScript + Express 5. Proyecto compila sin errores, 4 tests pasan, endpoint de salud devuelve JSON válido y 404 responde con error JSON sin stack trace.
- Validation: tsc --noEmit: clean
- Validation: vitest: 4/4 tests pass
- Validation: curl /health: 200 {status:ok,timestamp}
- Validation: curl /nonexistent: 404 {error:{code:NOT_FOUND}}
- Files changed: `src/index.ts`, `src/app.ts`, `src/config.ts`, `src/errors.ts`, `src/routes/health.ts`, `tests/health.test.ts`, `tests/errors.test.ts`, `README.md`, `package.json`, `tsconfig.json`
- Notes: Configuración por entorno con .env (PORT, NODE_ENV). Documentación en README con convenciones HTTP/JSON y límites MVP. Sin dependencias de UI, multiusuario ni uploads.

**Verdict**: pass

---
#### T1.2: Definir modelo de gasto y persistencia durable

**Status**: done

**Description**: Implementar el modelo persistente de gasto con identificador estable, fecha de ocurrencia, timestamp de creación, monto decimal exacto, moneda y categoría normalizada; incluir migración/inicialización reproducible e índices necesarios para la consulta futura.

**Evidence**:
- Summary: Se implementó persistencia SQLite con esquema idempotente, índices para consultas futuras, repositorio de gastos e importes decimales almacenados como texto.
- Validation: npm test (6 pruebas aprobadas, incluidas 2 de ExpenseRepository)
- Validation: npm run build (tsc aprobado)
- Files changed: `src/persistence/database.ts`, `src/expenses/expense.ts`, `src/expenses/expense-repository.ts`, `tests/expense-repository.test.ts`, `README.md`
- Notes: Una corrección de compilación ajustó el objeto de parámetros de SQLite a un Record explícito.

**Verdict**: pass

---
### P2 — Creación y recuperación de gastos

> Exponer el flujo principal de registrar un gasto y recuperarlo con validación atómica y respuestas REST/JSON estables.

#### T1.3: Implementar creación y consulta por ID

**Status**: done

**Description**: Implementar el endpoint REST para crear un gasto y el endpoint para recuperarlo por identificador. Aplicar validación de campos, normalización de categoría, serialización estable y errores JSON para datos inválidos, ID inexistente y fallos de persistencia.

**Evidence**:
- Summary: Se implementaron POST /expenses y GET /expenses/:id con validación atómica, errores JSON estables, persistencia SQLite configurable y serialización de importes decimales sin float.
- Validation: npm test (13 pruebas aprobadas; creación, recuperación tras reinicio, validación y 404 cubiertos)
- Validation: npm run build (tsc aprobado)
- Files changed: `src/routes/expenses.ts`, `src/app.ts`, `src/config.ts`, `src/persistence/database.ts`, `tests/expenses.test.ts`, `README.md`
- Notes: Dos correcciones de validación: aislamiento de base en entorno test para evitar bloqueo entre workers y ajuste de estrechamiento de tipos TypeScript.

**Verdict**: pass

---

## Learnings

- Las pruebas de integración con una base SQLite aislada por entorno test evitan bloqueos entre workers y hacen reproducible la validación.
- Los importes deben persistirse y serializarse como texto decimal para conservar precisión sin depender de float.

## Resolved Debt

_No debt resolved in this sprint._

## Recommendations for Sprint 2

- Planificar Sprint 2 para implementar GET /expenses con filtros por rango de fechas y categoría, ordenamiento estable y paginación.
- Agregar escenarios de Kyro para R3 antes de ejecutar Sprint 2; el análisis actual reporta cobertura de escenario faltante para ese requisito.
