import { SUPPORTED_CONTENT_TYPE_LIST } from "@fpp/shared";

export const ACCEPTED_FILE_TYPES = SUPPORTED_CONTENT_TYPE_LIST.join(",");

export const UPLOAD_STATE = {
  uploading: "uploading",
  done: "done",
  error: "error",
} as const;

export const PERCENT = 100;
