import type { Job } from "@fpp/shared";
import type { UploadProgress } from "./upload.types.js";

export interface JobsState {
  jobs: Job[];
  error?: string;
  refresh(): Promise<void>;
  upsert(job: Job): void;
}

export interface UploadsState {
  uploads: UploadProgress[];
  upload(file: File): Promise<void>;
  dismiss(id: string): void;
}
