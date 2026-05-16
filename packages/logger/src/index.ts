import { createLogger } from "./create-logger";

export type { CreateLoggerOptions, Logger, LogLevel } from "./create-logger";
export { createLogger, pino } from "./create-logger";

export const logger = createLogger({ service: "app" });

export * from "./error-tracker";
