import { FAILURE_STAGE, JOB_STATUS, type Job, type JobStatus } from "@fpp/shared";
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

export const findFinishedJobs = (previous: readonly Job[], next: readonly Job[]): Job[] => {
  const unfinishedBefore = new Set(previous.filter(isUnfinished).map(({ jobId }) => jobId));
  return next.filter((job) => unfinishedBefore.has(job.jobId) && !isUnfinished(job));
};

export const countByStatus = (jobs: readonly Job[]): Record<JobStatus, number> => {
  const counts: Record<JobStatus, number> = {
    [JOB_STATUS.pending]: 0,
    [JOB_STATUS.processing]: 0,
    [JOB_STATUS.completed]: 0,
    [JOB_STATUS.failed]: 0,
  };
  for (const job of jobs) counts[job.status] += 1;
  return counts;
};
