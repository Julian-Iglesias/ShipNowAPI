````markdown
# ShipNow API

API REST para la **gestión de pedidos, envíos y entregas**, desarrollada con Node.js, Express y MongoDB.

Permite administrar usuarios, productos y pedidos, asignar repartidores, realizar seguimiento de envíos, cargar comprobantes y generar datos simulados.

## Tecnologías

- **Backend:** Node.js 24, Express 5
- **Base de datos:** MongoDB 8, Mongoose
- **Documentación:** Swagger / OpenAPI 3.0.3
- **Testing:** Mocha, Chai, Supertest
- **Logging:** Winston
- **Archivos:** Multer
- **Mocks:** Faker.js
- **Contenedores:** Docker y Docker Compose

## Arquitectura

El proyecto utiliza una arquitectura por capas:

```text
Router → Controller → Service → Repository → MongoDB
```

- **Controllers:** reciben peticiones y devuelven respuestas.
- **Services:** contienen las validaciones y reglas de negocio.
- **Repositories:** realizan las operaciones sobre MongoDB.
- **Middlewares:** gestionan errores y funcionalidades transversales.

## Instalación local

**Requisitos:** Node.js 24, npm y MongoDB.

```bash
git clone https://github.com/Julian-Iglesias/ShipNowAPI.git
cd ShipNowAPI
npm ci
```

Crear un archivo `.env` utilizando `.env.example`:

```env
PORT=8080
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/shipnow
LOG_LEVEL=debug
CORS_ORIGIN=http://localhost:8080
```

Iniciar el servidor:

```bash
npm run dev
```

> Si MongoDB se ejecuta con Docker Compose y la API corre localmente, utilizar el puerto `27018` en `MONGODB_URI`.

## Docker Compose

El proyecto incluye un **Dockerfile multi-stage** y Docker Compose para ejecutar la API y MongoDB.

Incluye healthchecks y volúmenes persistentes.

### Iniciar los servicios

```bash
docker compose up -d --build
```

### Verificar contenedores

```bash
docker compose ps
```

### Detener servicios

```bash
docker compose down
```

**Accesos:**

- API: http://localhost:8080
- Swagger: http://localhost:8080/api/docs
- Health Check: http://localhost:8080/api/health

> Los datos de MongoDB, logs y uploads se conservan en volúmenes Docker.

## Endpoints principales

### Usuarios y productos

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/users` | Listar usuarios |
| POST | `/api/users` | Crear usuario |
| GET | `/api/users/:id` | Consultar usuario |
| GET | `/api/products` | Listar productos |
| POST | `/api/products` | Crear producto |
| GET | `/api/products/:id` | Consultar producto |

### Pedidos y tracking

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/orders` | Listar pedidos |
| POST | `/api/orders` | Crear pedido |
| GET | `/api/orders/:id` | Consultar pedido |
| PATCH | `/api/orders/:id` | Modificar pedido |
| PATCH | `/api/orders/:id/status` | Actualizar estado |
| GET | `/api/orders/:id/tracking` | Consultar seguimiento |
| DELETE | `/api/orders/:id` | Cancelar pedido |

**Estados disponibles:**

```text
PENDING → IN_TRANSIT → DELIVERED
    └──────→ CANCELLED
```

Cada cambio se registra en `trackingHistory`, incluyendo su fecha.

La cancelación es lógica: el pedido conserva sus datos e historial.

### Entregas

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/deliveries` | Listar entregas |
| POST | `/api/deliveries` | Crear entrega |
| GET | `/api/deliveries/:id` | Consultar entrega |
| PATCH | `/api/deliveries/:id/status` | Actualizar estado |

**Estados:**

```text
ASSIGNED → IN_TRANSIT → DELIVERED
```

Las entregas se asocian a un pedido y a un repartidor con rol `COURIER`.

Los cambios de estado se sincronizan con el tracking del pedido.

## Carga de archivos

Se utiliza **Multer** para gestionar documentos y comprobantes.

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/users/:id/documents` | Documento de usuario |
| POST | `/api/orders/:id/proofs` | Comprobante de pedido |
| POST | `/api/deliveries/:id/proofs` | Comprobante de entrega |

**Validaciones:**

- Formatos: PDF, JPG y PNG.
- Tamaño máximo: **5 MB**.
- Campo multipart: `file`.
- Validación de tipo y contenido.
- Metadatos almacenados en MongoDB.

Los archivos se guardan en `uploads/`, excluido del repositorio.

## Mocks

Generación de datos ficticios mediante **Faker.js**.

| Método | Endpoint |
|---|---|
| GET | `/api/mocks/users?qty=5` |
| GET | `/api/mocks/couriers?qty=5` |
| GET | `/api/mocks/orders?qty=5` |
| GET | `/api/mocks/deliveries?qty=5` |
| POST | `/api/mocks/seed?qty=5` |

- Cantidad permitida: **1 a 100**.
- Los GET no guardan datos.
- El seed inserta registros en MongoDB.
- Disponibles únicamente en desarrollo y testing.

## Manejo de errores

Se utiliza un sistema centralizado mediante:

- `AppError`
- Diccionario de errores
- Middleware global de Express

**Ejemplo de respuesta:**

```json
{
  "status": "error",
  "code": "ORDER_NOT_FOUND",
  "message": "Pedido no encontrado"
}
```

Incluye validaciones, errores 400, 404, 409, 413 y 500.

## Logging con Winston

Logger centralizado con niveles:

`fatal` · `error` · `warning` · `info` · `http` · `debug`

**Archivos generados:**

```text
logs/
├── error.log
└── combined.log
```

- `error.log`: errores y eventos críticos.
- `combined.log`: actividad general.
- Consola habilitada únicamente en desarrollo.
- Rotación de archivos por tamaño.

Los logs generados están excluidos de Git.

Endpoint de prueba: `GET /api/loggerTest` (desarrollo/testing).

## Swagger

Documentación interactiva con **OpenAPI 3.0.3**.

🔗 http://localhost:8080/api/docs

Incluye los endpoints principales, schemas, parámetros y respuestas HTTP.

## Testing funcional

Pruebas automatizadas con **Mocha, Chai y Supertest**.

Se verifican:

- Usuarios y productos.
- CRUD de pedidos.
- Tracking y cambios de estado.
- Creación y actualización de entregas.
- Mocks y seed.
- Carga de archivos.
- Manejo de errores.
- Swagger y health check.
- Paginación y límites.

### Configuración

Crear `.env.test` a partir de `.env.test.example`.

Ejemplo utilizando MongoDB de Docker Compose:

```env
NODE_ENV=test
PORT=8090
MONGODB_URI=mongodb://127.0.0.1:27018/shipnow_test
LOG_LEVEL=error
CORS_ORIGIN=http://localhost:8080
```

### Ejecutar los tests

```bash
npm test
```

Se utiliza la base independiente `shipnow_test`.

> Los tests limpian la base de pruebas. Nunca utilizar una base con información importante.

## Performance y producción

- Paginación mediante `page` y `limit`.
- Máximo de **100 resultados** por consulta.
- Límite de **100 KB** para JSON.
- Límite de **5 MB** por archivo.
- Variables de entorno centralizadas.
- Healthchecks de API y MongoDB.
- Endpoints internos restringidos en producción.
- Logging y errores centralizados.
- Dockerfile multi-stage.

## Seguridad

El archivo `.gitignore` excluye:

```text
node_modules/
.env
.env.test
.env.docker
logs/
uploads/
coverage/
```

Se incluyen `.env.example` y `.env.test.example` para facilitar la configuración.

**Nota:** ShipNow es un proyecto académico. No incorpora autenticación completa y la sincronización entre pedidos y entregas no utiliza transacciones multidocumento.

---

## Autor

**Julián Iglesias**

Proyecto desarrollado como entrega final de Backend.

[Repositorio en GitHub](https://github.com/Julian-Iglesias/ShipNowAPI)
````