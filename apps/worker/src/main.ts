import { getEnv } from "@app/config";
import { createLogger } from "@app/logger";
import { runStoryMaintenanceCycle } from "./jobs/story-jobs";

const env = getEnv();
const logger = createLogger({ service: "worker" });
const pollIntervalMinutes = env.WORKER_POLL_INTERVAL_MINUTES ?? 10;
const pollIntervalMs = pollIntervalMinutes * 60 * 1000;

let cycleRunning = false;

async function runCycle() {
  if (cycleRunning) {
    logger.warn("Skipping worker cycle because the previous run is still active");
    return;
  }

  cycleRunning = true;

  try {
    logger.info({ pollIntervalMinutes }, "Starting worker cycle");
    await runStoryMaintenanceCycle(logger);
  } catch (error) {
    logger.error({ error }, "Worker cycle failed");
  } finally {
    cycleRunning = false;
  }
}

async function main() {
  logger.info({ pollIntervalMinutes }, "Worker started");

  await runCycle();
  const timer = setInterval(() => void runCycle(), pollIntervalMs);
  timer.unref?.();
}

main().catch((error) => {
  logger.error({ error }, "Worker process failed");
  process.exit(1);
});
