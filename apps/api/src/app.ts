import Fastify, { type FastifyBaseLogger, type FastifyInstance } from "fastify";
import { API_PREFIX } from "./constants/http.constants.js";
import { registerErrorHandler } from "./plugins/error-handler.plugin.js";
import { fileRoutes } from "./routes/file.routes.js";
import { healthRoutes } from "./routes/health.routes.js";
import type { AppServices } from "./types/service.types.js";

export const buildApp = async ({ logger, files }: AppServices): Promise<FastifyInstance> => {

  const loggerInstance: FastifyBaseLogger = logger;
  const app = Fastify({ loggerInstance });

  registerErrorHandler(app);
  await app.register(healthRoutes);
  await app.register(fileRoutes, { prefix: API_PREFIX, files });

  return app;
};
