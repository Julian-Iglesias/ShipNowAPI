import request from "supertest";
import { expect } from "chai";

import app from "./helpers/testApp.js";
import User from "../src/models/user.model.js";

describe("Deliveries - Entrega Final", () => {

  async function createTestData() {

    const userResponse = await request(app)
      .post("/api/users")
      .send({
        name: "Cliente ShipNow",
        email: "cliente.delivery@test.com",
      });

    expect(userResponse.status).to.equal(201);

    const userId = userResponse.body._id;

    // Se crea como fixture porque el registro público asigna USER
    const courier = await User.create({
      name: "Repartidor ShipNow",
      email: "courier.delivery@test.com",
      role: "COURIER",
    });

    const orderResponse = await request(app)
      .post("/api/orders")
      .send({
        user: userId,
        description: "Paquete de prueba",
        total: 25000,
        priority: "HIGH",
      });

    expect(orderResponse.status).to.equal(201);

    return {
      userId,
      courierId: courier._id.toString(),
      orderId: orderResponse.body._id,
    };
  }

  async function createDelivery() {

    const data = await createTestData();

    const response = await request(app)
      .post("/api/deliveries")
      .send({
        order: data.orderId,
        courier: data.courierId,
      });

    expect(response.status).to.equal(201);

    return {
      ...data,
      deliveryId: response.body._id,
    };
  }

  // TEST 1
  it("GET /api/deliveries devuelve un listado", async () => {

    const response = await request(app)
      .get("/api/deliveries");

    expect(response.status).to.equal(200);
    expect(response.body).to.be.an("array");
  });

  // TEST 2
  it("crea una entrega con un repartidor válido", async () => {

    const data = await createTestData();

    const response = await request(app)
      .post("/api/deliveries")
      .send({
        order: data.orderId,
        courier: data.courierId,
      });

    expect(response.status).to.equal(201);

    expect(response.body).to.have.property("_id");

    expect(response.body.status).to.equal("ASSIGNED");

    expect(response.body.order).to.equal(data.orderId);

    expect(response.body.courier).to.equal(data.courierId);
  });

  // TEST 3
  it("consulta una entrega por ID", async () => {

    const data = await createDelivery();

    const response = await request(app)
      .get(`/api/deliveries/${data.deliveryId}`);

    expect(response.status).to.equal(200);

    expect(response.body._id).to.equal(data.deliveryId);

    expect(response.body.status).to.equal("ASSIGNED");
  });

  // TEST 4
  it("rechaza usuarios que no son repartidores", async () => {

    const data = await createTestData();

    const response = await request(app)
      .post("/api/deliveries")
      .send({
        order: data.orderId,
        courier: data.userId,
      });

    expect(response.status).to.equal(400);

    expect(response.body.code)
      .to.equal("INVALID_COURIER_ROLE");
  });

  // TEST 5
  it("sincroniza IN_TRANSIT con el pedido", async () => {

    const data = await createDelivery();

    const response = await request(app)
      .patch(`/api/deliveries/${data.deliveryId}/status`)
      .send({
        status: "IN_TRANSIT",
      });

    expect(response.status).to.equal(200);

    expect(response.body.status).to.equal("IN_TRANSIT");

    const orderResponse = await request(app)
      .get(`/api/orders/${data.orderId}`);

    expect(orderResponse.status).to.equal(200);

    expect(orderResponse.body.status).to.equal("IN_TRANSIT");

    const trackingResponse = await request(app)
      .get(`/api/orders/${data.orderId}/tracking`);

    expect(trackingResponse.status).to.equal(200);

    expect(trackingResponse.body.currentStatus)
      .to.equal("IN_TRANSIT");

    expect(trackingResponse.body.trackingHistory)
      .to.have.lengthOf(2);

  });

  // TEST 6
  it("completa una entrega y actualiza el tracking", async () => {

    const data = await createDelivery();

    await request(app)
      .patch(`/api/deliveries/${data.deliveryId}/status`)
      .send({
        status: "IN_TRANSIT",
      })
      .expect(200);

    const response = await request(app)
      .patch(`/api/deliveries/${data.deliveryId}/status`)
      .send({
        status: "DELIVERED",
      });

    expect(response.status).to.equal(200);

    expect(response.body.status).to.equal("DELIVERED");

    expect(response.body.deliveredAt).to.exist;

    const orderResponse = await request(app)
      .get(`/api/orders/${data.orderId}`);

    expect(orderResponse.status).to.equal(200);

    expect(orderResponse.body.status).to.equal("DELIVERED");

    const trackingResponse = await request(app)
      .get(`/api/orders/${data.orderId}/tracking`);

    expect(trackingResponse.status).to.equal(200);

    expect(trackingResponse.body.currentStatus)
      .to.equal("DELIVERED");

    expect(trackingResponse.body.trackingHistory)
      .to.have.lengthOf(3);

    const statuses = trackingResponse.body.trackingHistory
      .map(event => event.status);

    expect(statuses).to.deep.equal([
      "PENDING",
      "IN_TRANSIT",
      "DELIVERED",
    ]);

  });

  // TEST 7
  it("rechaza transiciones de entrega inválidas", async () => {

    const data = await createDelivery();

    // Intentar completar sin iniciar transporte
    const response = await request(app)
      .patch(`/api/deliveries/${data.deliveryId}/status`)
      .send({
        status: "DELIVERED",
      });

    expect(response.status).to.equal(400);

    expect(response.body.code)
      .to.equal("INVALID_DELIVERY_STATUS");

  });

  // TEST 8
  it("rechaza entregas de pedidos inexistentes", async () => {

    const data = await createTestData();

    const response = await request(app)
      .post("/api/deliveries")
      .send({
        order: "507f1f77bcf86cd799439011",
        courier: data.courierId,
      });

    expect(response.status).to.equal(404);

    expect(response.body.code).to.equal("ORDER_NOT_FOUND");

  });

});