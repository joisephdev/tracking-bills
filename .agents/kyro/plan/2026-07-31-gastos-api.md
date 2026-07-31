---
docType: plan
date: 2026-07-31
slug: gastos-api
title: API REST/JSON para registrar y consultar gastos personales
maturedFrom: rough
agents: []
---

# API REST/JSON para registrar y consultar gastos personales

## Core thesis

Una API REST/JSON enfocada en una sola persona permitirá registrar cada gasto en pocos pasos, conservarlo de forma confiable y consultarlo después, reduciendo la fricción de llevar control financiero y dejando una base estable para una futura UI y para adjuntar fotografías o PDF.

## Problem / Motivation

La persona quiere llevar el control de sus gastos, pero el registro debe ser rápido y guiado para no convertirse en otra carga. La idea original menciona fecha/día, monto y tipo de gasto, además de guardar los datos y eventualmente adjuntar comprobantes. En esta fase no se construirá la interfaz que hace las preguntas; la API debe exponer un contrato simple y predecible para que una UI futura pueda guiar el registro sin duplicar reglas de negocio.

El momento importa porque las decisiones de dominio tomadas ahora —qué campos son obligatorios, cómo se validan los montos y cómo se consultan los gastos— condicionarán cualquier cliente posterior.

## Current-state evidence

- **Evidencia:** el usuario quiere construir primero la API y no hará UI en esta fase. **Fuente:** conversación del 2026-07-31. **Confianza:** alta.
- **Evidencia:** el contrato elegido es HTTP REST/JSON. **Fuente:** respuesta explícita del usuario. **Confianza:** alta.
- **Evidencia:** el caso principal es registrar gastos personales con monto, fecha/día y tipo de gasto, y conservarlos para consulta. **Fuente:** descripción inicial del usuario. **Confianza:** alta.
- **Evidencia:** fotografías y PDF son una posibilidad futura, no un requisito de la primera fase. **Fuente:** descripción inicial del usuario. **Confianza:** alta.
- **Evidencia:** el repositorio no contiene archivos de aplicación, pruebas ni documentación relevante inspeccionable. **Fuente:** listado de archivos del proyecto, 2026-07-31. **Confianza:** alta.
- **Hipótesis:** una única persona será el propietario de los datos del MVP y no se requiere colaboración o múltiples cuentas todavía. **Validación:** confirmada parcialmente por “mis gastos”; debe mantenerse como límite del MVP.

## Who it's for

El usuario primario es la persona propietaria de sus gastos. Una UI futura —web o móvil— será un consumidor secundario, aunque no se implementa ahora.

La API debe permitir al consumidor crear un gasto sin conocer detalles de almacenamiento, recuperar un gasto creado y listar/filtrar gastos para responder preguntas como “qué gasté en un periodo” o “cuánto gasté por tipo”.

## What success looks like

- Un cliente HTTP puede crear un gasto válido enviando fecha, monto, moneda y tipo/categoría, y recibe un identificador y la representación persistida.
- Un gasto creado puede recuperarse por identificador y aparece en el listado correspondiente.
- El listado permite acotar por rango de fechas y categoría; los resultados son deterministas y paginables.
- El monto se conserva sin errores de precisión monetaria y nunca se acepta como un número negativo o cero.
- Entradas inválidas reciben errores JSON consistentes, sin crear registros parciales.
- La falsa sensación de éxito se detecta verificando persistencia tras reinicio de la API y comparando el total almacenado con los registros creados.
- El diseño no obliga a soportar archivos en la primera fase; añadir un comprobante posteriormente no requiere cambiar el significado de un gasto existente.

## Product laws / invariants

- **Cada gasto tiene fecha de ocurrencia, monto positivo, moneda y categoría/tipo.** Evita registros imposibles de clasificar o sumar.
- **Los montos se manejan con representación decimal exacta, nunca con aritmética binaria de punto flotante.** Evita totales financieros incorrectos por redondeo.
- **El identificador de un gasto es estable y único.** Evita que una UI o integración actualice/elimine otro gasto por colisión.
- **Crear un gasto es atómico.** Evita que una respuesta de error deje un gasto incompleto persistido.
- **Las respuestas de error son JSON y tienen una forma estable.** Permite que una futura UI guíe al usuario campo por campo.
- **La API no guarda archivos en el MVP ni inventa un comprobante asociado.** Evita acoplar almacenamiento de objetos y seguridad de archivos antes de validar el flujo principal.
- **El API es de un solo propietario en el MVP; no se mezclan datos de otras cuentas.** Evita introducir un modelo multiusuario no solicitado.

## Observable success and failure guarantees

- **Éxito de creación:** `201 Created`, cuerpo JSON con `id`, `date`, `amount`, `currency`, `category`, `createdAt` y enlaces o ubicación del recurso si se adopta ese estándar.
- **Éxito de lectura/listado:** `200 OK`; una búsqueda sin resultados devuelve una colección vacía, no un error.
- **Datos faltantes o inválidos:** `400 Bad Request` o `422 Unprocessable Entity` con código estable, mensaje legible y campos afectados; no se persiste nada.
- **Recurso inexistente:** `404 Not Found` con error JSON consistente.
- **Dependencia de persistencia no disponible:** `503 Service Unavailable`, sin afirmar que el gasto se guardó; el log permite diagnosticarlo.
- **Error inesperado:** `500 Internal Server Error` sin filtrar stack traces, secretos ni datos sensibles.
- **Entrada duplicada por reintento:** el contrato debe documentar que un POST puede crear dos recursos si se repite; la idempotencia de creación queda como extensión, salvo que una implementación posterior la incorpore explícitamente.
- **API no autorizada para exposición pública:** el despliegue inicial será local o privado; si se publica, deberá habilitar una barrera de acceso antes de considerarse listo para uso remoto.

## Outcome-based scope

### In

- API HTTP REST/JSON para el recurso `expense`.
- Crear, consultar por ID y listar gastos.
- Filtros por fecha inicial/final y categoría/tipo.
- Paginación y ordenamiento estable para listados.
- Validación de campos y errores JSON uniformes.
- Persistencia durable en una base de datos adecuada al proyecto.
- Migración o inicialización reproducible del esquema.
- Pruebas de contrato/integración para los flujos principales y estados de error.
- Documentación mínima del contrato HTTP para que otro cliente pueda consumirlo.
- Modelo extensible para añadir comprobantes en el futuro sin implementar upload.

### Explicitly out

- UI web, móvil, chat o flujo conversacional; se difiere porque el usuario pidió construir solo la API.
- Autenticación multiusuario, roles, compartir gastos y separación por cuentas; se difiere por el alcance personal del MVP.
- Fotografía, PDF, OCR, almacenamiento de archivos y antivirus; se difiere hasta validar el registro estructurado.
- Presupuestos, alertas, conciliación bancaria, importación desde bancos o tarjetas.
- Reportes y gráficas avanzadas; el listado filtrable es la base mínima para construirlos después.
- Conversión automática entre monedas; se guarda la moneda declarada, pero no se calcula una moneda base.

## Closed decisions with rationale

- **Decisión:** el MVP será una API HTTP REST/JSON. **Razonamiento:** fue elegido explícitamente por el usuario y permite servir a una futura UI web o móvil con un contrato sencillo. **Tradeoff:** requiere definir rutas y representaciones más explícitas que un esquema GraphQL. **Consecuencia:** las pruebas validarán status codes, JSON y semántica HTTP.
- **Decisión:** el alcance será single-owner/personal. **Razonamiento:** la necesidad expresada es registrar los gastos propios y no se pidió colaboración. **Tradeoff:** habrá que introducir identidad y aislamiento si luego se vuelve multiusuario. **Consecuencia:** no se diseñarán tablas, filtros ni permisos de equipos en esta fase.
- **Decisión:** fecha de ocurrencia y timestamp de creación serán campos distintos. **Razonamiento:** un gasto puede registrarse después del día en que ocurrió. **Tradeoff:** el cliente debe enviar la fecha de ocurrencia. **Consecuencia:** los filtros de negocio usarán la fecha del gasto, mientras el timestamp sirve para auditoría básica.
- **Decisión:** el monto tendrá moneda explícita y precisión decimal. **Razonamiento:** evita ambigüedad y errores de suma, incluso si inicialmente se usa una sola moneda. **Tradeoff:** una futura conversión requiere tasas y reglas adicionales. **Consecuencia:** el esquema no dependerá de un `float` ni asumirá una moneda implícita.
- **Decisión:** la categoría/tipo será texto normalizado y validado, no un enum cerrado. **Razonamiento:** el usuario aún no definió un catálogo y un enum prematuro bloquearía categorías personales. **Tradeoff:** la API deberá normalizar y documentar límites de longitud. **Consecuencia:** los filtros compararán el valor canónico guardado; un catálogo administrable puede añadirse después.
- **Decisión:** no se implementarán adjuntos todavía, pero el gasto tendrá un diseño que no los confunda con campos obligatorios. **Razonamiento:** los archivos fueron expresados como posibilidad futura. **Tradeoff:** no se puede probar aún el flujo de comprobantes. **Consecuencia:** una futura relación de attachments podrá apuntar al ID estable del gasto.
- **Hipótesis de implementación:** usar una base de datos relacional y migraciones reproducibles. **Razonamiento:** el dominio inicial es estructurado y necesita filtros por fechas/categoría. **Tradeoff:** añade configuración frente a un archivo local. **Consecuencia:** las pruebas deberán ejecutar contra una base aislada, no depender de estado manual.

## Constraints and tradeoffs

- No existe base de código previa inspeccionable; la estructura, framework y proveedor de base de datos quedan por elegir durante la implementación.
- La API debe ser consumible por clientes independientes del lenguaje: JSON UTF-8, campos documentados y códigos HTTP semánticos.
- El dominio debe ser simple para no sobre-diseñar el MVP, pero la precisión monetaria, la persistencia y la validación no son negociables.
- El despliegue local/privado es el límite operativo inicial. Una publicación en internet requiere autenticación, autorización, TLS, gestión de secretos, rate limiting y observabilidad antes de considerarse segura.
- La ausencia de UI desplaza la prueba de usabilidad a la claridad del contrato, los mensajes de validación y la consistencia de las respuestas.

## Risks, failure modes and degradation

- **Montos en `float`:** produce totales incorrectos. **Contención:** decimal exacto en dominio y persistencia; prueba con valores como `10.10` y `0.10`. **Señal:** discrepancia entre suma esperada y almacenada.
- **Categorías inconsistentes:** fragmenta filtros (`comida`, `Comida`, `food`). **Contención:** trim, límites y normalización definida; no traducir ni adivinar categorías. **Señal:** variantes inesperadas en consultas.
- **POST repetido por timeout:** puede duplicar un gasto. **Contención:** documentar semántica actual y reservar idempotency keys como siguiente incremento. **Señal:** dos registros con mismos datos creados en segundos.
- **Pérdida de datos por almacenamiento no durable:** destruye la confianza en la herramienta. **Contención:** base persistente, migraciones y prueba de reinicio/backup del entorno. **Señal:** un registro desaparece después de reiniciar.
- **API expuesta sin protección:** permite lectura o modificación no autorizada. **Contención:** entorno local/privado por defecto y gate de seguridad antes de exposición pública. **Señal:** endpoint accesible desde una red no prevista.
- **Archivos introducidos demasiado pronto:** amplían superficie de seguridad y operación. **Contención:** excluir uploads del contrato MVP. **Señal:** requisitos de MIME, tamaño, escaneo o almacenamiento aparecen antes de cerrar CRUD.

## Material open questions and decision impact

No quedan preguntas materiales para el alcance del MVP. El framework, proveedor de base de datos y mecanismo concreto de autenticación para un eventual despliegue remoto son decisiones de implementación condicionadas por el entorno; no cambian el contrato de negocio definido aquí. Si el usuario cambia a multiusuario o exige exposición pública, el alcance debe reabrirse antes de implementar.

## Execution blueprint

### 1. Fundar el servicio y el contrato

- **Objetivo:** crear un servicio ejecutable con configuración por entorno y contrato REST/JSON documentado.
- **Entradas:** decisión REST/JSON, alcance single-owner, campos mínimos del gasto.
- **Entregables:** proyecto base, endpoint de salud, configuración de entorno, convenciones de respuesta y documentación de endpoints.
- **Dependencias:** ninguna.
- **Gate:** el servicio arranca en un entorno limpio y devuelve JSON válido en salud y en una ruta inexistente.
- **Prueba de finalización:** un cliente HTTP puede descubrir cómo crear y consultar un gasto sin leer código interno.

### 2. Definir dominio, esquema y persistencia

- **Objetivo:** representar gastos de manera durable y exacta.
- **Entradas:** invariantes de monto, fecha, moneda, categoría e ID.
- **Entregables:** modelo de gasto, migración reproducible, índices para fecha/categoría y repositorio/servicio de persistencia.
- **Dependencias:** workstream 1.
- **Gate:** migración limpia y prueba de reinicio conservan un gasto.
- **Prueba de finalización:** los datos persistidos coinciden con la representación devuelta por la API.

### 3. Implementar creación y lectura

- **Objetivo:** registrar un gasto y recuperarlo de forma confiable.
- **Entradas:** contrato y esquema.
- **Entregables:** POST de creación, GET por ID, validación, serialización y errores uniformes.
- **Dependencias:** workstream 2.
- **Gate:** casos válidos, inválidos, ID inexistente y fallo de persistencia tienen status/body esperados.
- **Prueba de finalización:** un gasto válido creado por HTTP reaparece mediante GET, incluso tras reiniciar el servicio.

### 4. Implementar listado y filtros

- **Objetivo:** hacer consultables los gastos registrados.
- **Entradas:** fecha de ocurrencia, categoría normalizada e índices.
- **Entregables:** GET de colección con rango de fechas, categoría, ordenamiento y paginación documentados.
- **Dependencias:** workstream 3.
- **Gate:** los filtros no mezclan fuera de rango, la colección vacía es válida y la paginación es estable.
- **Prueba de finalización:** un conjunto sembrado produce exactamente los resultados esperados para cada filtro.

### 5. Endurecer, documentar y preparar evolución

- **Objetivo:** dejar el API listo para consumo controlado y futuras extensiones.
- **Entradas:** pruebas y riesgos identificados.
- **Entregables:** suite de integración/contrato, límites de entrada, logs sin secretos, instrucciones de ejecución y nota de evolución para attachments/idempotencia.
- **Dependencias:** workstreams 1–4.
- **Gate:** la suite pasa en entorno limpio y una revisión confirma que no hay upload ni exposición pública accidental.
- **Prueba de finalización:** otra persona puede levantar el servicio, ejecutar pruebas y consumir el CRUD documentado.

## Acceptance and validation matrix

| Resultado / ley | Escenario de aceptación | Evidencia requerida | Validación |
|---|---|---|---|
| Crear gasto válido | POST con fecha, monto, moneda y categoría | `201` y JSON con ID/campos | Prueba HTTP de integración |
| Persistencia durable | Crear, reiniciar servicio, GET por ID | Mismo recurso después del reinicio | Prueba contra base aislada |
| Monto exacto | Crear `10.10` y `0.10`, consultar/totalizar representación | Valores sin conversión binaria | Prueba de dominio y persistencia |
| Validación atómica | Omitir campo, enviar monto cero/negativo o formato inválido | `400/422`, error por campo, cero filas nuevas | Pruebas negativas |
| Listado filtrado | Sembrar varias fechas/categorías y consultar rangos | Solo coincidencias, orden estable | Pruebas de integración |
| Colección vacía | Consultar filtro sin coincidencias | `200` con lista vacía y metadatos coherentes | Prueba HTTP |
| Recurso inexistente | GET con ID desconocido | `404` JSON estable | Prueba HTTP |
| Fallo de dependencia | Simular base indisponible | `503` sin afirmar persistencia | Prueba de resiliencia/configuración |
| API extensible | Inspeccionar contrato y crear gasto sin archivo | Ningún attachment obligatorio ni upload activo | Revisión de contrato y pruebas de regresión |
| Seguridad de despliegue | Ejecutar configuración por defecto | Servicio local/privado; sin secretos en respuesta/log | Revisión operativa |

## Forge handoff

- **Objetivo propuesto:** construir una API REST/JSON single-owner para crear, recuperar y listar gastos personales con monto decimal exacto, fecha de ocurrencia, moneda, categoría, persistencia durable, filtros básicos y errores consistentes.
- **Requisitos candidatos:** contrato HTTP documentado; POST/GET de `expense`; validación atómica; decimal exacto; listados por rango/categoría con paginación; migraciones; pruebas de integración; configuración local/privada.
- **No-goals:** UI, multiusuario, adjuntos de foto/PDF, OCR, importación bancaria, presupuestos, alertas y conversión monetaria.
- **Dependencias:** runtime/framework y base de datos elegidos al iniciar; entorno local para ejecutar pruebas; si se solicita acceso remoto, seguridad de despliegue como prerequisito adicional.
- **Orden:** contrato y servicio → esquema/persistencia → creación/lectura → listado/filtros → endurecimiento/documentación.
- **Siguiente paso sugerido:** `/kyro:forge gastos-api` para convertir este pre-scope en una iniciativa gobernada; alternativamente, implementar directamente siguiendo los workstreams y la matriz de aceptación.

## Quality gate

| Criterio | Puntuación |
|---|---:|
| Thesis and causality | 15/15 |
| Grounding and evidence | 14/15 |
| Clarity and no ambiguity | 14/15 |
| Observable outcomes | 15/15 |
| Invariants and failures | 10/10 |
| Decisions and tradeoffs | 10/10 |
| Scope coherence | 10/10 |
| Executable handoff | 10/10 |
| **Total** | **98/100** |

Fuentes revisadas: conversación del usuario del 2026-07-31 y listado del repositorio vacío de aplicación. No quedan contradicciones materiales; las decisiones de framework, base de datos y autenticación remota permanecen como decisiones de implementación condicionadas al entorno y no alteran este contrato de MVP.
