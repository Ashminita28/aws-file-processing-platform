import type { z } from "zod";
import type { Job } from "@fpp/shared";
import type { createUploadBodySchema, listJobsQuerySchema } from "../schemas/file.schemas.js";

export type CreateUploadBody = z.output<typeof createUploadBodySchema>;

export type ListJobsQuery = z.output<typeof listJobsQuerySchema>;

export interface PresignedRequest {
  url: string;
  method: "PUT" | "GET";
  headers: Record<string, string>;
  expiresAt: string;
}

export interface CreateUploadResponse {
  job: Job;
  upload: PresignedRequest;
}

export interface DownloadResponse {
  download: PresignedRequest;
}
