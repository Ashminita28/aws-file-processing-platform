import type { FastifyPluginAsync } from "fastify";
import { HEALTH_PATH } from "../constants/http.constants.js";

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get(HEALTH_PATH, async () => ({ status: "ok" }));
};
