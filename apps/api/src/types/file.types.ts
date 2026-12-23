import type { z } from "zod";
import type { createUploadBodySchema, listJobsQuerySchema } from "../schemas/file.schemas.js";

export type CreateUploadBody = z.output<typeof createUploadBodySchema>;

export type ListJobsQuery = z.output<typeof listJobsQuerySchema>;
