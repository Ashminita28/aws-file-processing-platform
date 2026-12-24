import { JOB_STATUS, type JobStatus } from "@fpp/shared";

export const STATUS_LABELS: Readonly<Record<JobStatus, string>> = {
  [JOB_STATUS.pending]: "Pending",
  [JOB_STATUS.processing]: "Processing",
  [JOB_STATUS.completed]: "Completed",
  [JOB_STATUS.failed]: "Failed",
};

export const UNFINISHED_STATUSES: readonly JobStatus[] = [JOB_STATUS.pending, JOB_STATUS.processing];

export const SUMMARY_STATUSES: readonly JobStatus[] = [
  JOB_STATUS.processing,
  JOB_STATUS.completed,
  JOB_STATUS.failed,
];
