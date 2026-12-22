import { SUPPORTED_CONTENT_TYPES } from "../constants/job.constants.js";
import type { SupportedContentType } from "../types/job.types.js";

export const isSupportedContentType = (value: string): value is SupportedContentType =>
  Object.hasOwn(SUPPORTED_CONTENT_TYPES, value);

export const getFileTypeInfo = (contentType: SupportedContentType) => SUPPORTED_CONTENT_TYPES[contentType];
