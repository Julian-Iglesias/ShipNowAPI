import dotenv from "dotenv";

dotenv.config();

const requiredVars = ["PORT", "MONGODB_URI", "NODE_ENV"];

for (const variable of requiredVars) {
  if (!process.env[variable]?.trim()) {
    throw new Error(`Falta la variable de entorno: ${variable}`);
  }
}

const allowedEnvs = ["development", "test", "production"];
const allowedLogLevels = ["debug", "http", "info", "warning", "error", "fatal"];

const nodeEnv = process.env.NODE_ENV;

if (!allowedEnvs.includes(nodeEnv)) {
  throw new Error("NODE_ENV debe ser development, test o production");
}

const logLevel =
  process.env.LOG_LEVEL || (nodeEnv === "production" ? "info" : "debug");

if (!allowedLogLevels.includes(logLevel)) {
  throw new Error("LOG_LEVEL no es válido");
}

if (nodeEnv === "production" && ["debug", "http"].includes(logLevel)) {
  throw new Error("En producción LOG_LEVEL debe ser info o superior");
}

const config = {
  port: Number(process.env.PORT),
  mongodbUri: process.env.MONGODB_URI,
  nodeEnv,
  logLevel,
  corsOrigin: process.env.CORS_ORIGIN || "",
};

if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
  throw new Error("PORT debe ser un puerto válido");
}

if (!/^mongodb(\+srv)?:\/\//.test(config.mongodbUri)) {
  throw new Error("MONGODB_URI debe ser una URI de MongoDB válida");
}

export default Object.freeze(config);
