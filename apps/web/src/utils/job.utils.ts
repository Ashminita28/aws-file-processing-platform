import { FAILURE_STAGE, JOB_STATUS, type Job } from "@fpp/shared";
import { UNFINISHED_STATUSES } from "../constants/job-display.constants.js";

export const isUnfinished = (job: Job): boolean => UNFINISHED_STATUSES.includes(job.status);

export const hasUnfinishedJobs = (jobs: readonly Job[]): boolean => jobs.some(isUnfinished);

export const canRetry = (job: Job): boolean =>
  job.status === JOB_STATUS.failed && job.failureStage !== FAILURE_STAGE.validation;

export const canDownload = (job: Job): boolean => job.status === JOB_STATUS.completed;

export const upsertJob = (jobs: readonly Job[], job: Job): Job[] => {
  const others = jobs.filter(({ jobId }) => jobId !== job.jobId);
  return [job, ...others].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};
