import { createLogger } from "./create-logger";

export interface ErrorTrackerContext {
  method?: string;
  path?: string;
  requestId?: string;
  service?: string;
  statusCode?: number;
  userId?: string;
}

const trackerLogger = createLogger({ service: "error-tracker" });

export function captureException(error: unknown, context: ErrorTrackerContext = {}) {
  trackerLogger.error(
    {
      err: error instanceof Error ? error : undefined,
      error,
      context,
      destination: process.env.SENTRY_DSN ? "dsn-configured-hook" : "structured-log-hook",
    },
    "Captured exception",
  );
}
