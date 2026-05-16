import pino from "pino";

export type LogLevel = "trace" | "debug" | "info" | "warn" | "error" | "fatal";

export interface CreateLoggerOptions {
  service: string;
  level?: LogLevel;
  format?: "json" | "pretty";
  redactKeys?: string[];
}

const DEFAULT_REDACT_KEYS = [
  "password",
  "token",
  "authorization",
  "cookie",
  "set-cookie",
  "stripe_secret",
  "cloudinary_api_secret",
];

export function createLogger(options: CreateLoggerOptions): pino.Logger {
  const {
    service,
    level = (process.env.LOG_LEVEL as LogLevel) ?? "info",
    format = (process.env.LOG_FORMAT as "json" | "pretty") ?? "pretty",
    redactKeys = DEFAULT_REDACT_KEYS,
  } = options;

  const transport =
    format === "pretty"
      ? {
          target: "pino-pretty",
          options: { colorize: true, translateTime: "SYS:standard" },
        }
      : undefined;

  return pino({
    name: service,
    level,
    redact: redactKeys,
    transport,
    base: {
      service,
      environment: process.env.NODE_ENV ?? "development",
    },
    timestamp: pino.stdTimeFunctions.isoTime,
  });
}

export const logger = createLogger({ service: "app" });

export type Logger = pino.Logger;
export * from "./error-tracker";
export { pino };
