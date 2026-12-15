import winston from "winston";
import { mkdirSync } from "node:fs";
import config from "./env.config.js";

mkdirSync("logs", { recursive: true });

const levels = {
  fatal: 0,
  error: 1,
  warning: 2,
  info: 3,
  http: 4,
  debug: 5,
};

const fileFormat = winston.format.combine(
  winston.format.timestamp({
    format: "YYYY-MM-DD HH:mm:ss",
  }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
);

const consoleFormat = winston.format.combine(
  winston.format.timestamp({
    format: "HH:mm:ss",
  }),
  winston.format.printf(({ timestamp, level, message }) => {
    return `${timestamp} [${level}] ${message}`;
  }),
);

const transports = [
  new winston.transports.File({
    filename: "logs/error.log",
    level: "error",
    maxsize: 10 * 1024 * 1024,
    maxFiles: 5,
    format: fileFormat,
  }),

  new winston.transports.File({
    filename: "logs/combined.log",
    level: "debug",
    maxsize: 10 * 1024 * 1024,
    maxFiles: 5,
    format: fileFormat,
  }),
];

if (config.nodeEnv === "development") {
  transports.push(
    new winston.transports.Console({
      format: consoleFormat,
    }),
  );
}

const logger = winston.createLogger({
  levels,
  level: config.logLevel,
  transports,
});

export default logger;
