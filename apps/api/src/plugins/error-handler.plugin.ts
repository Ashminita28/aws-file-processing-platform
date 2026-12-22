import type { FastifyInstance } from "fastify";
import { ERROR_CODE, HTTP_STATUS } from "../constants/error.constants.js";
import { toErrorResponse } from "../utils/error-response.utils.js";

export const registerErrorHandler = (app: FastifyInstance): void => {
  app.setErrorHandler((error, request, reply) => {
    const response = toErrorResponse(error);
    if (response) return reply.status(response.status).send(response.body);

    request.log.error({ err: error }, "Unhandled error");
    return reply
      .status(HTTP_STATUS.internalError)
      .send({ error: { code: ERROR_CODE.internal, message: "Something went wrong" } });
  });
};
