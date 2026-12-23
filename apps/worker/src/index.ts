import { createServices } from "./container.js";
import { loadEnv } from "./env/worker.env.js";

const { logger, poller } = createServices(loadEnv());

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    logger.info({ signal }, "Stopping after the current job");
    poller.stop();
  });
}

await poller.run();
logger.info("Worker stopped");
