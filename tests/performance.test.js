
import request from "supertest";
import { expect } from "chai";
import app from "./helpers/testApp.js";

describe("Módulo 8 - Performance y Health Check", () => {

  it("GET /api/health devuelve el estado de la API", async () => {
    const res = await request(app).get("/api/health");

    expect(res.status).to.equal(200);
    expect(res.body.status).to.equal("ok");
    expect(res.body.environment).to.equal("test");
    expect(res.body.uptimeSeconds).to.be.a("number");
    expect(res.body.timestamp).to.be.a("string");
  });

  it("pagina correctamente los usuarios", async () => {
    for (let i = 1; i <= 3; i++) {
      const created = await request(app)
        .post("/api/users")
        .send({
          name: `Usuario ${i}`,
          email: `usuario${i}@test.com`,
        });

      expect(created.status).to.equal(201);
    }

    const first = await request(app)
      .get("/api/users?page=1&limit=2");

    const second = await request(app)
      .get("/api/users?page=2&limit=2");

    expect(first.status).to.equal(200);
    expect(first.body).to.have.lengthOf(2);
    expect(second.body).to.have.lengthOf(1);

    expect(first.body[0]._id)
      .to.not.equal(second.body[0]._id);
  });

  it("pagina y filtra correctamente los productos", async () => {
    for (let i = 1; i <= 3; i++) {
      const created = await request(app)
        .post("/api/products")
        .send({
          name: `Producto ${i}`,
          price: 1000 * i,
          stock: i === 3 ? 0 : 10,
        });

      expect(created.status).to.equal(201);
    }

    const res = await request(app)
      .get("/api/products?status=AVAILABLE&page=1&limit=1");

    expect(res.status).to.equal(200);
    expect(res.body).to.have.lengthOf(1);
    expect(res.body[0].status).to.equal("AVAILABLE");
  });

  it("pagina correctamente los pedidos", async () => {
    const user = await request(app)
      .post("/api/users")
      .send({
        name: "Cliente",
        email: "cliente-paginacion@test.com",
      });

    expect(user.status).to.equal(201);

    for (let i = 1; i <= 3; i++) {
      const created = await request(app)
        .post("/api/orders")
        .send({
          user: user.body._id,
          description: `Pedido ${i}`,
          total: 1000 * i,
        });

      expect(created.status).to.equal(201);
    }

    const res = await request(app)
      .get("/api/orders?page=2&limit=2");

    expect(res.status).to.equal(200);
    expect(res.body).to.have.lengthOf(1);
    expect(res.body[0]).to.have.property("_id");
  });

  it("rechaza parámetros de paginación inválidos", async () => {
    for (const route of [
      "/api/users?limit=101",
      "/api/orders?page=0",
      "/api/products?limit=-1",
    ]) {
      const res = await request(app).get(route);

      expect(res.status).to.equal(400);
      expect(res.body).to.include({
        status: "error",
        code: "INVALID_PAGINATION",
      });
      expect(res.body.message).to.be.a("string");
    }
  });

});
