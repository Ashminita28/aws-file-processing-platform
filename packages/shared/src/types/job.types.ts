import type { FAILURE_STAGE, FILE_KIND, JOB_STATUS, SUPPORTED_CONTENT_TYPES } from "../constants/job.constants.js";

export type JobStatus = (typeof JOB_STATUS)[keyof typeof JOB_STATUS];

export type FailureStage = (typeof FAILURE_STAGE)[keyof typeof FAILURE_STAGE];

export type FileKind = (typeof FILE_KIND)[keyof typeof FILE_KIND];

export type SupportedContentType = keyof typeof SUPPORTED_CONTENT_TYPES;

export interface Job {
  jobId: string;
  status: JobStatus;
  fileName: string;
  contentType: SupportedContentType;
  size: number;
  kind: FileKind;
  attempt: number;
  uploadKey: string;
  outputKey?: string;
  errorReason?: string;
  failureStage?: FailureStage;
  createdAt: string;
  updatedAt: string;
}

export type NewJob = Pick<Job, "jobId" | "fileName" | "contentType" | "size" | "kind" | "uploadKey">;

export type JobStatusChanges = Partial<Pick<Job, "outputKey" | "errorReason" | "failureStage">>;

export interface JobPage {
  jobs: Job[];
  nextCursor?: string;
}
