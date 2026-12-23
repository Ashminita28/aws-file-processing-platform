import type { FastifyError } from "fastify";
import { ZodError } from "zod";
import { InvalidCursorError, JobNotFoundError, JobNotRetryableError, JobStatusConflictError } from "@fpp/shared";
import { ERROR_CODE, HTTP_STATUS } from "../constants/error.constants.js";
import { HttpError } from "../errors/http.errors.js";
import type { ErrorResponse } from "../types/error.types.js";

const respond = (status: number, code: string, message: string, details?: unknown): ErrorResponse => ({
  status,
  body: { error: { code, message, ...(details !== undefined && { details }) } },
});

export const toErrorResponse = (error: unknown): ErrorResponse | undefined => {
  if (error instanceof ZodError) {
    const details = error.issues.map(({ path, message }) => ({ path: path.join("."), message }));
    return respond(HTTP_STATUS.badRequest, ERROR_CODE.validationFailed, "Invalid request", details);
  }
  if (error instanceof HttpError) return respond(error.statusCode, error.code, error.message);
  if (error instanceof JobNotFoundError) return respond(HTTP_STATUS.notFound, ERROR_CODE.jobNotFound, error.message);
  if (error instanceof JobStatusConflictError) return respond(HTTP_STATUS.conflict, ERROR_CODE.invalidStatus, error.message);
  if (error instanceof JobNotRetryableError) return respond(HTTP_STATUS.conflict, ERROR_CODE.notRetryable, error.message);
  if (error instanceof InvalidCursorError) return respond(HTTP_STATUS.badRequest, ERROR_CODE.invalidCursor, error.message);

  const { statusCode, code, message } = error as FastifyError;
  if (statusCode && statusCode < HTTP_STATUS.internalError) return respond(statusCode, code ?? ERROR_CODE.badRequest, message);
  return undefined;
};
