import type { Job, JobPage, JobStatus, JobStatusChanges, NewJob } from "./job.types.js";

export interface ListJobsOptions {
  limit: number;
  cursor?: string | undefined;
}

export interface JobRepository {
  create(job: NewJob): Promise<Job>;
  get(jobId: string): Promise<Job | undefined>;
  listRecent(options: ListJobsOptions): Promise<JobPage>;
  updateStatus(jobId: string, to: JobStatus, changes?: JobStatusChanges): Promise<Job>;
  startRetry(jobId: string): Promise<Job>;
}
