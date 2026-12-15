import { expect } from "chai";
import swaggerSpec from "../src/config/swagger.js";

describe("Swagger - Entrega Final", () => {
  // TEST 1
  it("documenta los endpoints principales de ShipNow", () => {
    const endpoints = [
      ["get", "/api/health"],
      ["get", "/api/users"],
      ["post", "/api/users"],
      ["get", "/api/orders"],
      ["post", "/api/orders"],
      ["get", "/api/orders/{id}"],
      ["patch", "/api/orders/{id}"],
      ["delete", "/api/orders/{id}"],
      ["patch", "/api/orders/{id}/status"],
      ["get", "/api/orders/{id}/tracking"],
      ["get", "/api/mocks/users"],
      ["get", "/api/mocks/deliveries"],
      ["post", "/api/mocks/seed"],
      ["get", "/api/loggerTest"],
      ["post", "/api/users/{id}/documents"],
      ["post", "/api/orders/{id}/proofs"],
      ["post", "/api/deliveries/{id}/proofs"],
    ];

    for (const [method, path] of endpoints) {
      expect(
        swaggerSpec.paths[path]?.[method],
        `Falta documentar ${method.toUpperCase()} ${path}`,
      ).to.exist;
    }
  });

  // TEST 2
  it("incluye los schemas principales", () => {
    const schemas = swaggerSpec.components.schemas;

    const requiredSchemas = [
      "User",
      "Order",
      "Delivery",
      "ErrorResponse",
      "SuccessResponse",
      "TrackingEvent",
      "TrackingResponse",
      "UpdateOrderDetails",
      "FileMetadata",
    ];

    for (const name of requiredSchemas) {
      expect(schemas[name], `Falta el schema ${name}`).to.exist;
    }
  });

  // TEST 3
  it("documenta el historial de tracking", () => {
    const order = swaggerSpec.components.schemas.Order;

    expect(order.properties.trackingHistory).to.exist;
    expect(order.properties.trackingHistory.type).to.equal("array");

    const tracking = swaggerSpec.components.schemas.TrackingResponse;

    expect(tracking.properties.currentStatus).to.exist;
    expect(tracking.properties.trackingHistory).to.exist;
  });

  // TEST 4
  it("documenta las respuestas de error del CRUD", () => {
    const paths = swaggerSpec.paths;

    expect(paths["/api/orders/{id}"].patch.responses["400"]).to.exist;

    expect(paths["/api/orders/{id}"].delete.responses["404"]).to.exist;

    expect(paths["/api/orders/{id}/tracking"].get.responses["404"]).to.exist;

    expect(paths["/api/orders/{id}/status"].patch.responses["409"]).to.exist;
  });

  // TEST 5
  it("utiliza una versión válida de OpenAPI", () => {
    expect(swaggerSpec.openapi).to.equal("3.0.3");

    expect(swaggerSpec.info.title).to.equal("ShipNow API");

    expect(swaggerSpec.info.version).to.be.a("string");
  });

  // TEST 6
  it("no contiene referencias a schemas inexistentes", () => {
    const schemas = swaggerSpec.components.schemas;
    const references = [];

    function findReferences(value) {
      if (!value || typeof value !== "object") {
        return;
      }

      if (typeof value.$ref === "string") {
        references.push(value.$ref);
      }

      for (const child of Object.values(value)) {
        findReferences(child);
      }
    }

    findReferences(swaggerSpec.paths);
    findReferences(schemas);

    for (const reference of references) {
      const prefix = "#/components/schemas/";

      expect(reference.startsWith(prefix)).to.equal(true);

      const schemaName = reference.slice(prefix.length);

      expect(schemas[schemaName], `Referencia inexistente: ${reference}`).to
        .exist;
    }
  });
});
