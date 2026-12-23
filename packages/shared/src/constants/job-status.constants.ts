import type { JobStatus } from "../types/job.types.js";
import { JOB_STATUS } from "./job.constants.js";

const { pending, processing, completed, failed } = JOB_STATUS;


export const JOB_STATUS_TRANSITIONS: Readonly<Record<JobStatus, readonly JobStatus[]>> = {
  [pending]: [processing, failed],
  [processing]: [processing, completed, failed],
  [completed]: [],
  [failed]: [pending],
};
