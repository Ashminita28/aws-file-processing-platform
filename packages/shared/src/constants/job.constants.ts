import type { SupportedContentType } from "../types/job.types.js";

export const JOB_STATUS = {
  pending: "pending",
  processing: "processing",
  completed: "completed",
  failed: "failed",
} as const;

export const FAILURE_STAGE = {
  validation: "validation",
  processing: "processing",
} as const;

export const FILE_KIND = {
  image: "image",
  pdf: "pdf",
} as const;

export const SUPPORTED_CONTENT_TYPES = {
  "image/png": { extension: "png", kind: FILE_KIND.image },
  "image/jpeg": { extension: "jpg", kind: FILE_KIND.image },
  "application/pdf": { extension: "pdf", kind: FILE_KIND.pdf },
} as const;

export const SUPPORTED_CONTENT_TYPE_LIST = Object.keys(SUPPORTED_CONTENT_TYPES) as [
  SupportedContentType,
  ...SupportedContentType[],
];

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const MAX_FILE_NAME_LENGTH = 200;

export const FIRST_ATTEMPT = 1;
