import type { Job, JobStatus } from "@fpp/shared";
import type { UploadProgress } from "./upload.types.js";

export interface UploadPanelProps {
  uploads: UploadProgress[];
  onSelect(files: File[]): void;
  onDismiss(id: string): void;
}

export interface JobTableProps {
  jobs: Job[];
  onDownload(job: Job): void;
  onRetry(job: Job): void;
}

export interface JobRowProps {
  job: Job;
  onDownload(job: Job): void;
  onRetry(job: Job): void;
}

export interface StatusBadgeProps {
  status: JobStatus;
}
