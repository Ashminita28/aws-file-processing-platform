import type { Job, JobStatus } from "@fpp/shared";
import type { Toast } from "./toast.types.js";
import type { UploadProgress } from "./upload.types.js";

export interface UploadPanelProps {
  uploads: UploadProgress[];
  onSelect(files: File[]): void;
  onDismiss(id: string): void;
}

export interface JobTableProps {
  jobs: Job[];
  loading: boolean;
  busyIds: ReadonlySet<string>;
  onDownload(job: Job): void;
  onRetry(job: Job): void;
}

export interface JobRowProps {
  job: Job;
  busy: boolean;
  onDownload(job: Job): void;
  onRetry(job: Job): void;
}

export interface StatusBadgeProps {
  status: JobStatus;
}

export interface JobSummaryProps {
  jobs: Job[];
}

export interface ToastStackProps {
  toasts: Toast[];
  onDismiss(id: string): void;
}

export interface DateTimeProps {
  iso: string;
}
