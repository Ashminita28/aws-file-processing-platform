import type { ErrorResponseBody } from "@fpp/shared";
import type { ERROR_CODE } from "../constants/error.constants.js";

export type ErrorCode = (typeof ERROR_CODE)[keyof typeof ERROR_CODE];

export interface ErrorResponse {
  status: number;
  body: ErrorResponseBody;
}
