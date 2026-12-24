import { MAX_UPLOAD_BYTES, SUPPORTED_CONTENT_TYPE_LIST } from "@fpp/shared";

export const ACCEPTED_FILE_TYPES = SUPPORTED_CONTENT_TYPE_LIST.join(",");

export const ACCEPTED_FILE_LABEL = "PNG, JPG or PDF";

export const MAX_UPLOAD_LABEL = `${MAX_UPLOAD_BYTES / (1024 * 1024)} MB`;

export const UPLOAD_STATE = {
  uploading: "uploading",
  done: "done",
  error: "error",
} as const;

export const PERCENT = 100;

export const UPLOAD_ROW_LINGER_MS = 4000;
