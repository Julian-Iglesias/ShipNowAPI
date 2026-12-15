import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import config from "./config/env.config.js";
import swaggerSpec from "./config/swagger.js";
import AppError from "./utils/AppError.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import usersRouter from "./routes/users.router.js";
import productRouter from "./routes/product.router.js";
import orderRouter from "./routes/order.router.js";
import mockRouter from "./routes/mock.router.js";
import loggerRouter from "./routes/logger.router.js";
import fileRouter from "./routes/file.router.js";
import deliveryRouter from "./routes/delivery.router.js";

const app = express();

app.disable("x-powered-by");

app.use(
  cors({
    origin: config.nodeEnv === "production" ? config.corsOrigin || false : true,
  }),
);

app.use(express.json({ limit: "100kb" }));

//Health check público
app.get("/api/health", (req, res) => {
  return res.status(200).json({
    status: "ok",
    environment: config.nodeEnv,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

//Restringir herramientas internas en producción
const internalOnly = (req, res, next) => {
  if (config.nodeEnv === "production") {
    return next(new AppError("ROUTE_NOT_FOUND"));
  }

  next();
};


app.use("/api/users", usersRouter);
app.use("/api/products", productRouter);
app.use("/api/orders", orderRouter);
app.use("/api/deliveries", deliveryRouter);
app.use("/api", fileRouter);
app.use("/api/mocks", internalOnly, mockRouter);
app.use("/api/loggerTest", internalOnly, loggerRouter);

// Swagger permanece disponible en producción
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));


app.use((req, res, next) => {
  next(new AppError("ROUTE_NOT_FOUND"));
});


app.use(errorHandler);

export default app;
