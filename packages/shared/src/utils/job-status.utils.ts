import { JOB_STATUS } from "../constants/job.constants.js";
import { JOB_STATUS_TRANSITIONS } from "../constants/job-status.constants.js";
import type { JobStatus } from "../types/job.types.js";

export const canTransition = (from: JobStatus, to: JobStatus): boolean =>
  JOB_STATUS_TRANSITIONS[from].includes(to);

export const getAllowedPreviousStatuses = (to: JobStatus): JobStatus[] =>
  (Object.keys(JOB_STATUS_TRANSITIONS) as JobStatus[]).filter((from) => canTransition(from, to));


export const isFinalStatus = (status: JobStatus): boolean =>
  JOB_STATUS_TRANSITIONS[status].every((next) => next === JOB_STATUS.pending);
