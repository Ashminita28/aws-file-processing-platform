import type {
  CreateUploadRequest,
  CreateUploadResponse,
  DownloadResponse,
  ErrorResponseBody,
  JobPage,
  JobResponse,
} from "@fpp/shared";
import { API_BASE_PATH, JSON_HEADERS, RECENT_JOBS_LIMIT } from "../constants/api.constants.js";
import { ApiError } from "../errors/api.errors.js";

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE_PATH}${path}`, init);
  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const error = (body as ErrorResponseBody | undefined)?.error;
    throw new ApiError(response.status, error?.code ?? "UNKNOWN", error?.message ?? response.statusText);
  }
  return body as T;
};

export const createUpload = (input: CreateUploadRequest): Promise<CreateUploadResponse> =>
  request("/files", { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(input) });

export const listRecentJobs = (): Promise<JobPage> => request(`/files?limit=${RECENT_JOBS_LIMIT}`);

export const getDownload = (jobId: string): Promise<DownloadResponse> => request(`/files/${jobId}/download`);

export const retryJob = (jobId: string): Promise<JobResponse> => request(`/files/${jobId}/retry`, { method: "POST" });
