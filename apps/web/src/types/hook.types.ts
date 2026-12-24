import type { Job } from "@fpp/shared";
import type { Notify, Toast } from "./toast.types.js";
import type { UploadProgress } from "./upload.types.js";

export interface JobsState {
  jobs: Job[];
  loading: boolean;
  error?: string;
  refresh(): Promise<void>;
  upsert(job: Job): void;
}

export interface JobsOptions {
  onFinished(job: Job): void;
}

export interface UploadsState {
  uploads: UploadProgress[];
  upload(file: File): Promise<void>;
  dismiss(id: string): void;
}

export interface UploadsOptions {
  onCreated(job: Job): void;
  notify: Notify;
}

export interface ToastsState {
  toasts: Toast[];
  notify: Notify;
  dismiss(id: string): void;
}
