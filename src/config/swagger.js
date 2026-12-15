const ref = (name) => ({
  $ref: `#/components/schemas/${name}`,
});

const arr = (name) => ({
  type: "array",
  items: ref(name),
});

const ok = (schema, description = "Operación exitosa") => ({
  description,
  content: {
    "application/json": { schema },
  },
});

const fail = (description) => ok(ref("ErrorResponse"), description);

const qtyParam = {
  name: "qty",
  in: "query",
  required: false,
  description: "Cantidad de registros (1 a 100). Por defecto: 2.",
  schema: {
    type: "integer",
    minimum: 1,
    maximum: 100,
    default: 2,
  },
};

const idParam = {
  name: "id",
  in: "path",
  required: true,
  description: "ID de MongoDB (24 caracteres hexadecimales)",
  schema: { type: "string" },
};

const body = (name) => ({
  required: true,
  content: {
    "application/json": {
      schema: ref(name),
    },
  },
});

const swaggerSpec = {
  openapi: "3.0.3",

  info: {
    title: "ShipNow API",
    version: "1.0.0",
    description:
      "API REST de ShipNow desarrollada con Node.js, Express y MongoDB. Incluye usuarios, productos, pedidos y entregas simuladas, generación de datos de prueba y logging.",
  },

  servers: [
    {
      url: "http://localhost:8080",
      description: "Servidor local",
    },
  ],

  tags: [
    { name: "Users", description: "Gestión de usuarios" },
    { name: "Products", description: "Gestión de productos" },
    { name: "Orders", description: "Pedidos simulados" },
    { name: "Deliveries", description: "Entregas simuladas" },
    { name: "Mocks", description: "Generación y carga de datos ficticios" },
    { name: "Logger", description: "Herramientas internas de logging" },
  ],

  components: {
    schemas: {
      User: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string", example: "Juan Pérez" },
          email: { type: "string", format: "email" },
          role: {
            type: "string",
            enum: ["USER", "ADMIN", "COURIER"],
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },

      CreateUser: {
        type: "object",
        required: ["name", "email"],
        properties: {
          name: { type: "string", example: "Juan Pérez" },
          email: {
            type: "string",
            format: "email",
            example: "juan@example.com",
          },
        },
        description: "Los usuarios nuevos reciben el rol USER.",
      },

      Product: {
        type: "object",
        properties: {
          _id: { type: "string" },
          name: { type: "string" },
          description: { type: "string" },
          price: { type: "number", minimum: 0 },
          stock: { type: "integer", minimum: 0 },
          status: {
            type: "string",
            enum: ["AVAILABLE", "OUT_OF_STOCK"],
          },
        },
      },

      CreateProduct: {
        type: "object",
        required: ["name", "price", "stock"],
        properties: {
          name: { type: "string", example: "Notebook" },
          description: { type: "string", example: "Notebook de prueba" },
          price: { type: "number", minimum: 0, example: 150000 },
          stock: { type: "integer", minimum: 0, example: 10 },
        },
      },

      OrderItem: {
        type: "object",
        description:
          "Esquema de referencia para futuros ítems de pedido. No se utiliza todavía en el modelo Order.",
        properties: {
          product: { type: "string" },
          quantity: { type: "integer", minimum: 1 },
          unitPrice: { type: "number", minimum: 0 },
        },
      },

      Order: {
        type: "object",
        properties: {
          _id: { type: "string" },
          user: { type: "string", description: "ID del usuario" },
          description: { type: "string" },
          total: { type: "number", minimum: 0 },
          status: {
            type: "string",
            enum: ["PENDING", "IN_TRANSIT", "DELIVERED", "CANCELLED"],
          },
          priority: {
            type: "string",
            enum: ["LOW", "MEDIUM", "HIGH"],
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },

      Delivery: {
        type: "object",
        properties: {
          _id: { type: "string" },
          order: { type: "string", description: "ID del pedido" },
          courier: {
            type: "string",
            nullable: true,
            description: "ID del repartidor",
          },
          status: {
            type: "string",
            enum: ["ASSIGNED", "IN_TRANSIT", "DELIVERED"],
          },
          deliveredAt: {
            type: "string",
            format: "date-time",
            nullable: true,
          },
          createdAt: { type: "string", format: "date-time" },
          updatedAt: { type: "string", format: "date-time" },
        },
      },

      ErrorResponse: {
        type: "object",
        required: ["status", "code", "message"],
        properties: {
          status: { type: "string", example: "error" },
          code: {
            type: "string",
            example: "INVALID_MOCK_QUANTITY",
          },
          message: {
            type: "string",
            example: "La cantidad debe ser un entero entre 1 y 100",
          },
        },
      },

      SuccessResponse: {
        type: "object",
        required: ["status", "message"],
        properties: {
          status: { type: "string", example: "success" },
          message: { type: "string" },
          data: { type: "object", additionalProperties: true },
        },
      },

      MockOrders: {
        type: "object",
        properties: {
          users: arr("User"),
          orders: arr("Order"),
        },
      },

      MockDeliveries: {
        type: "object",
        properties: {
          users: arr("User"),
          couriers: arr("User"),
          orders: arr("Order"),
          deliveries: arr("Delivery"),
        },
      },

      SeedResponse: {
        type: "object",
        properties: {
          status: { type: "string", example: "success" },
          message: {
            type: "string",
            example: "Datos de prueba insertados correctamente",
          },
          data: {
            type: "object",
            properties: {
              inserted: {
                type: "object",
                properties: {
                  users: { type: "integer", example: 2 },
                  couriers: { type: "integer", example: 2 },
                  orders: { type: "integer", example: 2 },
                  deliveries: { type: "integer", example: 2 },
                },
              },
            },
          },
        },
      },
    },
  },

  paths: {},
};

// USERS

swaggerSpec.paths["/api/users"] = {
  get: {
    tags: ["Users"],
    summary: "Listar usuarios",
    responses: {
      200: ok(arr("User")),
      500: fail("INTERNAL_ERROR"),
    },
  },

  post: {
    tags: ["Users"],
    summary: "Crear usuario",
    requestBody: body("CreateUser"),
    responses: {
      201: ok(ref("User"), "Usuario creado"),
      400: fail("INVALID_USER_NAME, INVALID_USER_EMAIL o INVALID_JSON"),
      409: fail("DUPLICATE_EMAIL"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.paths["/api/users/{id}"] = {
  get: {
    tags: ["Users"],
    summary: "Obtener usuario por ID",
    parameters: [idParam],
    responses: {
      200: ok(ref("User")),
      400: fail("INVALID_USER_ID"),
      404: fail("USER_NOT_FOUND"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

// PRODUCTS

swaggerSpec.paths["/api/products"] = {
  get: {
    tags: ["Products"],
    summary: "Listar productos",
    parameters: [
      {
        name: "status",
        in: "query",
        required: false,
        schema: {
          type: "string",
          enum: ["AVAILABLE", "OUT_OF_STOCK"],
        },
      },
    ],
    responses: {
      200: ok(arr("Product")),
      400: fail("INVALID_PRODUCT_STATUS"),
      500: fail("INTERNAL_ERROR"),
    },
  },

  post: {
    tags: ["Products"],
    summary: "Crear producto",
    requestBody: body("CreateProduct"),
    responses: {
      201: ok(ref("Product"), "Producto creado"),
      400: fail(
        "INVALID_PRODUCT_NAME, INVALID_PRODUCT_PRICE, INVALID_PRODUCT_STOCK o INVALID_JSON",
      ),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.paths["/api/products/{id}"] = {
  get: {
    tags: ["Products"],
    summary: "Obtener producto por ID",
    parameters: [idParam],
    responses: {
      200: ok(ref("Product")),
      400: fail("INVALID_PRODUCT_ID"),
      404: fail("PRODUCT_NOT_FOUND"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

// MOCKS

swaggerSpec.paths["/api/mocks/users"] = {
  get: {
    tags: ["Mocks", "Users"],
    summary: "Generar usuarios ficticios sin guardar",
    parameters: [qtyParam],
    responses: {
      200: ok(arr("User")),
      400: fail("INVALID_MOCK_QUANTITY"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.paths["/api/mocks/couriers"] = {
  get: {
    tags: ["Mocks", "Deliveries"],
    summary: "Generar repartidores ficticios sin guardar",
    parameters: [qtyParam],
    responses: {
      200: ok(arr("User")),
      400: fail("INVALID_MOCK_QUANTITY"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.paths["/api/mocks/orders"] = {
  get: {
    tags: ["Orders", "Mocks"],
    summary: "Generar pedidos y usuarios relacionados",
    description: "Genera datos ficticios sin guardarlos en MongoDB.",
    parameters: [qtyParam],
    responses: {
      200: ok(ref("MockOrders")),
      400: fail("INVALID_MOCK_QUANTITY"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.paths["/api/mocks/deliveries"] = {
  get: {
    tags: ["Deliveries", "Mocks"],
    summary: "Generar entregas, pedidos, usuarios y repartidores",
    description: "Genera datos ficticios sin guardarlos en MongoDB.",
    parameters: [qtyParam],
    responses: {
      200: ok(ref("MockDeliveries")),
      400: fail("INVALID_MOCK_QUANTITY"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.paths["/api/mocks/seed"] = {
  post: {
    tags: ["Mocks"],
    summary: "Insertar datos de prueba en MongoDB",
    description:
      "Solo disponible con NODE_ENV=development. No recibe body: la cantidad se envía mediante el parámetro query qty. Inserta clientes, repartidores, pedidos y entregas. Una falla puede dejar inserciones parciales.",
    parameters: [qtyParam],
    responses: {
      201: ok(ref("SeedResponse"), "Datos insertados"),
      400: fail("INVALID_MOCK_QUANTITY"),
      403: fail("SEED_FORBIDDEN"),
      500: fail("SEED_FAILED o INTERNAL_ERROR"),
    },
  },
};

// LOGGER

swaggerSpec.paths["/api/loggerTest"] = {
  get: {
    tags: ["Logger"],
    summary: "Probar los seis niveles de Winston",
    description:
      "Herramienta interna de validación, no es una funcionalidad de negocio. Solo disponible en desarrollo. Genera logs debug, http, info, warning, error y fatal.",
    responses: {
      200: ok(ref("SuccessResponse"), "Prueba de logger ejecutada"),
      404: fail("ROUTE_NOT_FOUND: entorno distinto de development"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.components.schemas.CreateOrder = {
  type: "object",
  required: ["user", "description", "total"],
  properties: {
    user: {
      type: "string",
      description: "ID de un usuario existente",
    },
    description: {
      type: "string",
      example: "Envío de notebook",
    },
    total: {
      type: "number",
      minimum: 0,
      example: 25000,
    },
    priority: {
      type: "string",
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "MEDIUM",
    },
  },
};

swaggerSpec.components.schemas.UpdateOrderStatus = {
  type: "object",
  required: ["status"],
  properties: {
    status: {
      type: "string",
      enum: ["PENDING", "IN_TRANSIT", "DELIVERED", "CANCELLED"],
    },
  },
};

swaggerSpec.paths["/api/orders"] = {
  get: {
    tags: ["Orders"],
    summary: "Listar pedidos",
    responses: {
      200: ok(arr("Order")),
      500: fail("INTERNAL_ERROR"),
    },
  },
  post: {
    tags: ["Orders"],
    summary: "Crear pedido",
    requestBody: body("CreateOrder"),
    responses: {
      201: ok(ref("Order")),
      400: fail("INVALID_ORDER_DATA o INVALID_JSON"),
      404: fail("USER_NOT_FOUND"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.paths["/api/orders/{id}"] = {
  get: {
    tags: ["Orders"],
    summary: "Consultar pedido por ID",
    parameters: [idParam],
    responses: {
      200: ok(ref("Order")),
      400: fail("INVALID_ORDER_ID"),
      404: fail("ORDER_NOT_FOUND"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.paths["/api/orders/{id}/status"] = {
  patch: {
    tags: ["Orders"],
    summary: "Actualizar estado de pedido",
    parameters: [idParam],
    requestBody: body("UpdateOrderStatus"),
    responses: {
      200: ok(ref("Order")),
      400: fail("INVALID_ORDER_ID, INVALID_ORDER_STATUS o INVALID_JSON"),
      404: fail("ORDER_NOT_FOUND"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.components.schemas.FileMetadata = {
  type: "object",
  properties: {
    _id: { type: "string" },
    originalName: { type: "string" },
    storedName: { type: "string" },
    path: { type: "string" },
    mimeType: {
      type: "string",
      enum: ["application/pdf", "image/jpeg", "image/png"],
    },
    size: { type: "integer", maximum: 5242880 },
    documentType: { type: "string" },
    uploadedAt: { type: "string", format: "date-time" },
  },
};

swaggerSpec.components.schemas.UploadSuccess = {
  type: "object",
  properties: {
    status: { type: "string", example: "success" },
    message: {
      type: "string",
      example: "Archivo cargado correctamente",
    },
    data: {
      type: "object",
      properties: {
        entityId: { type: "string" },
        file: {
          $ref: "#/components/schemas/FileMetadata",
        },
      },
    },
  },
};

const uploadFileProperty = {
  type: "string",
  format: "binary",
  description: "Archivo PDF, JPG o PNG (máximo 5 MB)",
};

const uploadResponse = {
  description: "Archivo guardado y asociado correctamente",
  content: {
    "application/json": {
      schema: {
        $ref: "#/components/schemas/UploadSuccess",
      },
    },
  },
};

const uploadError = (description) => ({
  description,
  content: {
    "application/json": {
      schema: {
        $ref: "#/components/schemas/ErrorResponse",
      },
    },
  },
});

const uploadIdParameter = {
  name: "id",
  in: "path",
  required: true,
  description: "ID de MongoDB",
  schema: { type: "string" },
};

swaggerSpec.paths["/api/users/{id}/documents"] = {
  post: {
    tags: ["Users"],
    summary: "Subir documento de usuario",
    description:
      "Adjunta un documento a un usuario existente y guarda sus metadatos en MongoDB.",
    parameters: [uploadIdParameter],
    requestBody: {
      required: true,
      content: {
        "multipart/form-data": {
          schema: {
            type: "object",
            required: ["file", "documentType"],
            properties: {
              file: uploadFileProperty,
              documentType: {
                type: "string",
                enum: ["DNI", "PASSPORT", "LICENSE"],
              },
            },
          },
        },
      },
    },
    responses: {
      201: uploadResponse,
      400: uploadError(
        "FILE_REQUIRED, INVALID_FILE_TYPE, INVALID_FILE_FIELD, INVALID_DOCUMENT_TYPE, INVALID_USER_ID o INVALID_UPLOAD_DATA",
      ),
      404: uploadError("USER_NOT_FOUND"),
      413: uploadError("FILE_TOO_LARGE"),
      500: uploadError("FILE_SAVE_FAILED o INTERNAL_ERROR"),
    },
  },
};

const proofBody = {
  required: true,
  content: {
    "multipart/form-data": {
      schema: {
        type: "object",
        required: ["file"],
        properties: {
          file: uploadFileProperty,
        },
      },
    },
  },
};

swaggerSpec.paths["/api/orders/{id}/proofs"] = {
  post: {
    tags: ["Orders"],
    summary: "Subir comprobante de pedido",
    parameters: [uploadIdParameter],
    requestBody: proofBody,
    responses: {
      201: uploadResponse,
      400: uploadError(
        "FILE_REQUIRED, INVALID_FILE_TYPE, INVALID_FILE_FIELD, INVALID_ORDER_ID o INVALID_UPLOAD_DATA",
      ),
      404: uploadError("ORDER_NOT_FOUND"),
      413: uploadError("FILE_TOO_LARGE"),
      500: uploadError("FILE_SAVE_FAILED o INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.paths["/api/deliveries/{id}/proofs"] = {
  post: {
    tags: ["Deliveries"],
    summary: "Subir comprobante de entrega",
    parameters: [uploadIdParameter],
    requestBody: proofBody,
    responses: {
      201: uploadResponse,
      400: uploadError(
        "FILE_REQUIRED, INVALID_FILE_TYPE, INVALID_FILE_FIELD, INVALID_DELIVERY_ID o INVALID_UPLOAD_DATA",
      ),
      404: uploadError("DELIVERY_NOT_FOUND"),
      413: uploadError("FILE_TOO_LARGE"),
      500: uploadError("FILE_SAVE_FAILED o INTERNAL_ERROR"),
    },
  },
};

const paginationParameters = [
  {
    name: "page",
    in: "query",
    required: false,
    description: "Número de página, desde 1",
    schema: { type: "integer", minimum: 1, default: 1 },
  },
  {
    name: "limit",
    in: "query",
    required: false,
    description: "Resultados por página, máximo 100",
    schema: {
      type: "integer",
      minimum: 1,
      maximum: 100,
      default: 20,
    },
  },
];

for (const route of ["/api/users", "/api/products", "/api/orders"]) {
  const endpoint = swaggerSpec.paths[route].get;

  endpoint.parameters = [
    ...(endpoint.parameters || []),
    ...paginationParameters,
  ];

  endpoint.responses[400] = fail(
    route === "/api/products"
      ? "INVALID_PAGINATION o INVALID_PRODUCT_STATUS"
      : "INVALID_PAGINATION",
  );
}

swaggerSpec.paths["/api/health"] = {
  get: {
    tags: ["Logger"],
    summary: "Consultar estado de la API",
    description:
      "Health check público. No muestra credenciales ni información sensible. No comprueba la disponibilidad de MongoDB.",
    responses: {
      200: {
        description: "API funcionando",
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                status: { type: "string", example: "ok" },
                environment: {
                  type: "string",
                  example: "production",
                },
                uptimeSeconds: {
                  type: "integer",
                  example: 120,
                },
                timestamp: {
                  type: "string",
                  format: "date-time",
                },
              },
            },
          },
        },
      },
    },
  },
};

for (const route of [
  "/api/mocks/users",
  "/api/mocks/couriers",
  "/api/mocks/orders",
  "/api/mocks/deliveries",
  "/api/mocks/seed",
]) {
  const operation = route.endsWith("/seed") ? "post" : "get";

  const endpoint = swaggerSpec.paths[route][operation];

  endpoint.description =
    (endpoint.description || "") +
    " Endpoint interno disponible únicamente en desarrollo y testing. En producción devuelve 404.";

  endpoint.responses[404] = fail("ROUTE_NOT_FOUND en producción");
}

swaggerSpec.paths["/api/loggerTest"].get.description =
  "Herramienta interna de validación de Winston. Disponible solo en desarrollo y testing; en producción devuelve 404.";

swaggerSpec.components.schemas.TrackingEvent = {
  type: "object",
  required: ["status", "changedAt"],
  properties: {
    status: {
      type: "string",
      enum: ["PENDING", "IN_TRANSIT", "DELIVERED", "CANCELLED"],
      example: "IN_TRANSIT",
    },
    changedAt: {
      type: "string",
      format: "date-time",
    },
  },
};

swaggerSpec.components.schemas.Order.properties.trackingHistory = {
  type: "array",
  items: ref("TrackingEvent"),
};

swaggerSpec.components.schemas.Order.properties.proofs = {
  type: "array",
  items: ref("FileMetadata"),
};

swaggerSpec.components.schemas.UpdateOrderDetails = {
  type: "object",
  additionalProperties: false,
  description: "Campos permitidos para modificar un envío.",
  properties: {
    description: {
      type: "string",
      example: "Entrega de paquete actualizada",
    },
    total: {
      type: "number",
      minimum: 0,
      example: 30000,
    },
    priority: {
      type: "string",
      enum: ["LOW", "MEDIUM", "HIGH"],
    },
  },
};

swaggerSpec.components.schemas.TrackingResponse = {
  type: "object",
  properties: {
    orderId: {
      type: "string",
      example: "507f1f77bcf86cd799439011",
    },
    currentStatus: {
      type: "string",
      enum: ["PENDING", "IN_TRANSIT", "DELIVERED", "CANCELLED"],
    },
    trackingHistory: {
      type: "array",
      items: ref("TrackingEvent"),
    },
  },
};

swaggerSpec.paths["/api/orders/{id}"].patch = {
  tags: ["Orders"],
  summary: "Modificar los datos de un envío",
  description:
    "Permite modificar descripción, total y prioridad. No permite cambiar directamente el estado ni el historial.",
  parameters: [idParam],
  requestBody: body("UpdateOrderDetails"),
  responses: {
    200: ok(ref("Order"), "Envío actualizado correctamente"),
    400: fail("INVALID_ORDER_ID o INVALID_ORDER_DATA"),
    404: fail("ORDER_NOT_FOUND"),
    500: fail("INTERNAL_ERROR"),
  },
};

swaggerSpec.paths["/api/orders/{id}"].delete = {
  tags: ["Orders"],
  summary: "Cancelar un envío",
  description:
    "Cancelación lógica. Cambia el estado a CANCELLED sin eliminar el pedido ni su historial. No permite cancelar envíos entregados.",
  parameters: [idParam],
  responses: {
    200: ok(ref("Order"), "Envío cancelado correctamente"),
    400: fail("INVALID_ORDER_ID o INVALID_ORDER_STATUS"),
    404: fail("ORDER_NOT_FOUND"),
    409: fail("ORDER_STATUS_CONFLICT"),
    500: fail("INTERNAL_ERROR"),
  },
};

swaggerSpec.paths["/api/orders/{id}/tracking"] = {
  get: {
    tags: ["Orders"],
    summary: "Consultar tracking de un envío",
    description:
      "Devuelve el estado actual y el historial cronológico de cambios del envío.",
    parameters: [idParam],
    responses: {
      200: ok(
        ref("TrackingResponse"),
        "Historial de seguimiento obtenido correctamente"
      ),
      400: fail("INVALID_ORDER_ID"),
      404: fail("ORDER_NOT_FOUND"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.paths["/api/orders/{id}/status"].patch.responses[409] =
  fail("ORDER_STATUS_CONFLICT");


swaggerSpec.components.schemas.CreateDelivery = {
  type: "object",
  required: ["order", "courier"],
  additionalProperties: false,
  properties: {
    order: {
      type: "string",
      description: "ID del pedido asociado",
      example: "507f1f77bcf86cd799439011",
    },
    courier: {
      type: "string",
      description: "ID de un usuario con rol COURIER",
      example: "507f191e810c19729de860ea",
    },
  },
};


swaggerSpec.components.schemas.UpdateDeliveryStatus = {
  type: "object",
  required: ["status"],
  properties: {
    status: {
      type: "string",
      enum: ["ASSIGNED", "IN_TRANSIT", "DELIVERED"],
      example: "IN_TRANSIT",
    },
  },
};


swaggerSpec.components.schemas.Delivery.properties.proofs = {
  type: "array",
  items: ref("FileMetadata"),
};


swaggerSpec.paths["/api/deliveries"] = {
  get: {
    tags: ["Deliveries"],
    summary: "Listar entregas",
    description: "Obtiene las entregas registradas con paginación.",
    parameters: paginationParameters,
    responses: {
      200: ok(arr("Delivery"), "Listado de entregas"),
      400: fail("INVALID_PAGINATION"),
      500: fail("INTERNAL_ERROR"),
    },
  },

  post: {
    tags: ["Deliveries"],
    summary: "Crear una entrega",
    description:
      "Asocia un pedido existente a un repartidor con rol COURIER. La entrega comienza en estado ASSIGNED.",
    requestBody: body("CreateDelivery"),
    responses: {
      201: ok(ref("Delivery"), "Entrega creada correctamente"),
      400: fail(
        "INVALID_DELIVERY_DATA, INVALID_COURIER_ROLE o INVALID_JSON"
      ),
      404: fail("ORDER_NOT_FOUND o USER_NOT_FOUND"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};

swaggerSpec.paths["/api/deliveries/{id}"] = {
  get: {
    tags: ["Deliveries"],
    summary: "Consultar una entrega por ID",
    parameters: [idParam],
    responses: {
      200: ok(ref("Delivery"), "Entrega encontrada"),
      400: fail("INVALID_DELIVERY_ID"),
      404: fail("DELIVERY_NOT_FOUND"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};


swaggerSpec.paths["/api/deliveries/{id}/status"] = {
  patch: {
    tags: ["Deliveries"],
    summary: "Actualizar el estado de una entrega",
    description:
      "Permite avanzar de ASSIGNED a IN_TRANSIT y de IN_TRANSIT a DELIVERED. Sincroniza el estado del pedido y registra el cambio en su tracking.",
    parameters: [idParam],
    requestBody: body("UpdateDeliveryStatus"),
    responses: {
      200: ok(ref("Delivery"), "Estado actualizado"),
      400: fail(
        "INVALID_DELIVERY_ID o INVALID_DELIVERY_STATUS"
      ),
      404: fail("DELIVERY_NOT_FOUND o ORDER_NOT_FOUND"),
      409: fail("DELIVERY_STATUS_CONFLICT o ORDER_STATUS_CONFLICT"),
      500: fail("INTERNAL_ERROR"),
    },
  },
};
export default swaggerSpec;
