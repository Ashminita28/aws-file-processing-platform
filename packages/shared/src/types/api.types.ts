import type { Job } from "./job.types.js";

export interface PresignedRequest {
  url: string;
  method: "PUT" | "GET";
  headers: Record<string, string>;
  expiresAt: string;
}

export interface CreateUploadRequest {
  fileName: string;
  contentType: string;
  size: number;
}

export interface CreateUploadResponse {
  job: Job;
  upload: PresignedRequest;
}

export interface JobResponse {
  job: Job;
}

export interface DownloadResponse {
  download: PresignedRequest;
}

export interface ErrorResponseBody {
  error: { code: string; message: string; details?: unknown };
}
