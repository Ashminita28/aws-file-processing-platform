export const ERROR_CODE = {
  validationFailed: "VALIDATION_FAILED",
  badRequest: "BAD_REQUEST",
  invalidCursor: "INVALID_CURSOR",
  jobNotFound: "JOB_NOT_FOUND",
  invalidStatus: "INVALID_STATUS",
  outputNotReady: "OUTPUT_NOT_READY",
  notRetryable: "NOT_RETRYABLE",
  queueUnavailable: "QUEUE_UNAVAILABLE",
  originForbidden: "ORIGIN_FORBIDDEN",
  internal: "INTERNAL_ERROR",
} as const;

export const HTTP_STATUS = {
  ok: 200,
  created: 201,
  accepted: 202,
  badRequest: 400,
  forbidden: 403,
  notFound: 404,
  conflict: 409,
  internalError: 500,
  serviceUnavailable: 503,
} as const;
