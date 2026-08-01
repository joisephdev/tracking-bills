# Tracking Bills — API REST/JSON (NestJS)

API REST/JSON single-owner para registrar, persistir y consultar gastos personales.

**Stack:** NestJS 11 · SQLite · Swagger  
**MVP single-owner**: sin autenticación, sin multiusuario, sin UI.

> Arquitectura y convenciones para agentes: [`AGENTS.md`](./AGENTS.md) (symlink: [`CLAUDE.md`](./CLAUDE.md)).

## Requisitos

- Node.js >= 20
- npm >= 10

## Instalación y ejecución

```bash
npm install
cp .env.example .env        # Solo la primera vez
npm run dev                  # nest start --watch
npm run build
npm run start
```

El servidor escucha en `http://localhost:3000` (configurable con `PORT`).

## Arquitectura

Monolito modular NestJS con capas por feature:

```
Controller → Service → Repository → SQLite
                ↓
             domain/ (reglas puras)
```

Módulos actuales: `HealthModule`, `ExpensesModule`.  
Ver estructura completa en [`AGENTS.md`](./AGENTS.md).

## Documentación OpenAPI / Swagger

- **Swagger UI:** [http://localhost:3000/docs](http://localhost:3000/docs)
- **JSON:** [http://localhost:3000/docs/openapi.json](http://localhost:3000/docs/openapi.json)
- **YAML:** [http://localhost:3000/docs/openapi.yaml](http://localhost:3000/docs/openapi.yaml)

La especificación se genera desde decoradores `@nestjs/swagger` en el código.

## Endpoints

### GET /health

Salud del servicio.

**Response 200**

```json
{
  "status": "ok",
  "timestamp": "2026-07-31T12:00:00.000Z"
}
```

## Convenciones HTTP/JSON

| Concepto | Convención |
|----------|-----------|
| Content-Type | `application/json; charset=utf-8` |
| Cuerpo de solicitudes | JSON, UTF-8 |
| Cuerpo de respuestas | JSON, UTF-8 |
| Éxito | 2xx con representación JSON |
| Ruta no encontrada | 404 con `{ "error": { "code": "NOT_FOUND", "message": "..." } }` |
| Error de validación | 422 con `{ "error": { "code": "VALIDATION_ERROR", "message": "..." } }` |
| Persistencia no disponible | 503 con `{ "error": { "code": "PERSISTENCE_UNAVAILABLE", "message": "..." } }` |
| Error interno | 500 con `{ "error": { "code": "INTERNAL_ERROR", "message": "Error interno del servidor" } }` sin stack trace |

## Configuración por entorno

Variables de entorno (`.env`):

| Variable | Default | Descripción |
|----------|---------|-------------|
| `PORT` | `3000` | Puerto del servidor |
| `NODE_ENV` | `development` | Entorno (`development`, `production`, `test`) |
| `DATABASE_PATH` | `data/tracking-bills.sqlite` | Archivo SQLite persistente |

La persistencia se guarda en SQLite. El esquema se inicializa automáticamente e
idempotentemente al abrir la base de datos; los montos se almacenan como texto
decimal para evitar conversiones a punto flotante.

### POST /expenses

Crea un gasto. El monto se recibe como texto decimal para preservar precisión:

```json
{ "date": "2026-07-31", "amount": "10.10", "currency": "USD", "category": "comida" }
```

Devuelve `201` con `id`, `date`, `amount`, `currency`, `category` y `createdAt`.

### GET /expenses/:id

Recupera un gasto persistido por su identificador, o un error JSON `404` si no existe.

### GET /expenses

Lista gastos ordenados por `date` descendente y, en empates, por `id` ascendente.
Acepta `page` (por defecto `1`), `limit` (por defecto `20`, máximo `100`),
`dateFrom` y `dateTo` inclusivos (`YYYY-MM-DD`), y `category` normalizada.
Los parámetros inválidos —incluidos fechas mal formadas, rangos invertidos,
categorías vacías y paginación fuera de límites— devuelven `422` JSON.

```http
GET /expenses?dateFrom=2026-07-01&dateTo=2026-07-31&category=comida&page=1&limit=20
```

La respuesta contiene `items`, `page`, `limit`, `total` y `hasNextPage`. Una
consulta sin coincidencias devuelve `200` y `items: []`; nunca se responde `404`
por una colección vacía.

## Pruebas

```bash
npm test
npm run build
```

## Límites del MVP

- No incluye UI web, móvil ni flujo conversacional.
- No soporta múltiples usuarios, roles ni equipos.
- No incluye uploads de archivos.
- Single-owner: todos los gastos pertenecen a un único propietario implícito.
