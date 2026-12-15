import request from "supertest";
import { expect } from "chai";
import app from "./helpers/testApp.js";

describe("Tracking y CRUD de envíos", () => {
  async function createUser() {
    const res = await request(app).post("/api/users").send({
      name: "Cliente Tracking",
      email: "tracking@test.com",
    });

    expect(res.status).to.equal(201);

    return res.body._id;
  }

  async function createOrder() {
    const userId = await createUser();

    const res = await request(app).post("/api/orders").send({
      user: userId,
      description: "Envío de prueba",
      total: 25000,
      priority: "HIGH",
    });

    expect(res.status).to.equal(201);

    return res.body;
  }

  // TEST 1
  it("crea un envío con tracking inicial", async () => {
    const order = await createOrder();

    expect(order.status).to.equal("PENDING");
    expect(order.trackingHistory).to.be.an("array");
    expect(order.trackingHistory).to.have.lengthOf(1);

    expect(order.trackingHistory[0].status).to.equal("PENDING");
  });

  // TEST 2
  it("permite modificar los datos de un envío", async () => {
    const order = await createOrder();

    const res = await request(app).patch(`/api/orders/${order._id}`).send({
      description: "Descripción actualizada",
      total: 30000,
      priority: "MEDIUM",
    });

    expect(res.status).to.equal(200);
    expect(res.body.description).to.equal("Descripción actualizada");
    expect(res.body.total).to.equal(30000);
    expect(res.body.priority).to.equal("MEDIUM");
  });

  // TEST 3
  it("registra los cambios de estado en el tracking", async () => {
    const order = await createOrder();

    const update = await request(app)
      .patch(`/api/orders/${order._id}/status`)
      .send({
        status: "IN_TRANSIT",
      });

    expect(update.status).to.equal(200);
    expect(update.body.status).to.equal("IN_TRANSIT");

    const tracking = await request(app).get(
      `/api/orders/${order._id}/tracking`,
    );

    expect(tracking.status).to.equal(200);
    expect(tracking.body.currentStatus).to.equal("IN_TRANSIT");

    expect(tracking.body.trackingHistory).to.have.lengthOf(2);

    expect(tracking.body.trackingHistory[0].status).to.equal("PENDING");

    expect(tracking.body.trackingHistory[1].status).to.equal("IN_TRANSIT");
  });

  // TEST 4
  it("permite cancelar un envío conservando el historial", async () => {
    const order = await createOrder();

    const res = await request(app).delete(`/api/orders/${order._id}`);

    expect(res.status).to.equal(200);
    expect(res.body.status).to.equal("CANCELLED");

    const tracking = await request(app).get(
      `/api/orders/${order._id}/tracking`,
    );

    expect(tracking.status).to.equal(200);
    expect(tracking.body.currentStatus).to.equal("CANCELLED");

    expect(tracking.body.trackingHistory).to.have.lengthOf(2);

    const existingOrder = await request(app).get(`/api/orders/${order._id}`);

    expect(existingOrder.status).to.equal(200);
    expect(existingOrder.body.status).to.equal("CANCELLED");
  });

  // TEST 5
  it("rechaza transiciones de estado inválidas", async () => {
    const order = await createOrder();

    const res = await request(app)
      .patch(`/api/orders/${order._id}/status`)
      .send({
        status: "DELIVERED",
      });

    expect(res.status).to.equal(400);
    expect(res.body.code).to.equal("INVALID_ORDER_STATUS");
  });

  // TEST 6
  it("no permite cancelar un envío entregado", async () => {
    const order = await createOrder();

    await request(app)
      .patch(`/api/orders/${order._id}/status`)
      .send({
        status: "IN_TRANSIT",
      })
      .expect(200);

    await request(app)
      .patch(`/api/orders/${order._id}/status`)
      .send({
        status: "DELIVERED",
      })
      .expect(200);

    const res = await request(app).delete(`/api/orders/${order._id}`);

    expect(res.status).to.equal(400);
    expect(res.body.code).to.equal("INVALID_ORDER_STATUS");
  });

  // TEST 7
  it("no duplica eventos cuando se repite un estado", async () => {
    const order = await createOrder();

    const res = await request(app)
      .patch(`/api/orders/${order._id}/status`)
      .send({
        status: "PENDING",
      });

    expect(res.status).to.equal(200);

    const tracking = await request(app).get(
      `/api/orders/${order._id}/tracking`,
    );

    expect(tracking.body.trackingHistory).to.have.lengthOf(1);
  });

  // TEST 8
  it("rechaza modificaciones con datos inválidos", async () => {
    const order = await createOrder();

    const res = await request(app).patch(`/api/orders/${order._id}`).send({
      total: -1000,
    });

    expect(res.status).to.equal(400);
    expect(res.body.code).to.equal("INVALID_ORDER_DATA");
  });

  it("devuelve 404 si el tracking no existe", async () => {
    const res = await request(app).get(
      "/api/orders/507f1f77bcf86cd799439011/tracking",
    );

    expect(res.status).to.equal(404);
    expect(res.body.code).to.equal("ORDER_NOT_FOUND");
  });
});
