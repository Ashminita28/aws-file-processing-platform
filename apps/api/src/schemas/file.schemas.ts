import { z } from "zod";
import { MAX_FILE_NAME_LENGTH, MAX_UPLOAD_BYTES, SUPPORTED_CONTENT_TYPE_LIST } from "@fpp/shared";
import { DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE } from "../constants/pagination.constants.js";

export const createUploadBodySchema = z.object({
  fileName: z.string().trim().min(1).max(MAX_FILE_NAME_LENGTH),
  contentType: z.enum(SUPPORTED_CONTENT_TYPE_LIST),
  size: z.number().int().positive().max(MAX_UPLOAD_BYTES),
});

export const jobIdParamsSchema = z.object({
  id: z.uuid(),
});

export const listJobsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
  cursor: z.string().min(1).optional(),
});
