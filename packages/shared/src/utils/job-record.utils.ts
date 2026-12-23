import { FIRST_ATTEMPT, JOB_STATUS } from "../constants/job.constants.js";
import { RECENT_JOBS_PARTITION } from "../constants/jobs-table.constants.js";
import { FILE_RETENTION_DAYS } from "../constants/storage.constants.js";
import type { Job, NewJob } from "../types/job.types.js";
import type { JobRecord } from "../types/jobs-table.types.js";
import { toJobPartitionKey, toRecentJobsSortKey } from "./key.utils.js";
import { epochSecondsAfterDays } from "./time.utils.js";

export const toNewJobRecord = (newJob: NewJob, now: string): JobRecord => ({
  ...newJob,
  status: JOB_STATUS.pending,
  attempt: FIRST_ATTEMPT,
  createdAt: now,
  updatedAt: now,
  PK: toJobPartitionKey(newJob.jobId),
  GSI1PK: RECENT_JOBS_PARTITION,
  GSI1SK: toRecentJobsSortKey(now, newJob.jobId),
  expiresAt: epochSecondsAfterDays(FILE_RETENTION_DAYS, Date.parse(now)),
});

export const toJob = ({ PK: _pk, GSI1PK: _gsiPk, GSI1SK: _gsiSk, expiresAt: _expiresAt, ...job }: JobRecord): Job => job;
