import type { FastifyInstance } from "fastify";
import { ORIGIN_VERIFY_HEADER } from "@fpp/shared";
import { ERROR_CODE, HTTP_STATUS } from "../constants/error.constants.js";
import { API_PREFIX } from "../constants/http.constants.js";
import { secretsMatch } from "../utils/secret.utils.js";

// The CloudFront prefix list admits every distribution, so the shared header proves the request came through ours
export const registerOriginVerification = (app: FastifyInstance, secret: string): void => {
  app.addHook("onRequest", async (request, reply) => {
    if (!request.url.startsWith(API_PREFIX)) return;
    const header = request.headers[ORIGIN_VERIFY_HEADER];
    if (secretsMatch(typeof header === "string" ? header : undefined, secret)) return;

    request.log.warn("Request without a valid origin header");
    return reply
      .status(HTTP_STATUS.forbidden)
      .send({ error: { code: ERROR_CODE.originForbidden, message: "Requests must come through the site" } });
  });
};
