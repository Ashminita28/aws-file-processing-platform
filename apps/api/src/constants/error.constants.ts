export const ERROR_CODE = {
  validationFailed: "VALIDATION_FAILED",
  badRequest: "BAD_REQUEST",
  invalidCursor: "INVALID_CURSOR",
  jobNotFound: "JOB_NOT_FOUND",
  invalidStatus: "INVALID_STATUS",
  outputNotReady: "OUTPUT_NOT_READY",
  internal: "INTERNAL_ERROR",
} as const;

export const HTTP_STATUS = {
  ok: 200,
  created: 201,
  badRequest: 400,
  notFound: 404,
  conflict: 409,
  internalError: 500,
} as const;
