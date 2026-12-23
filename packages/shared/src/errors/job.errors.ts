import type { JobStatus } from "../types/job.types.js";

export class JobNotFoundError extends Error {
  constructor(readonly jobId: string) {
    super(`Job ${jobId} not found`);
    this.name = "JobNotFoundError";
  }
}

export class JobStatusConflictError extends Error {
  constructor(
    readonly jobId: string,
    readonly currentStatus: JobStatus,
    readonly requestedStatus: JobStatus,
  ) {
    super(`Job ${jobId} cannot move from ${currentStatus} to ${requestedStatus}`);
    this.name = "JobStatusConflictError";
  }
}

export class InvalidCursorError extends Error {
  constructor() {
    super("Invalid pagination cursor");
    this.name = "InvalidCursorError";
  }
}

export class JobNotRetryableError extends Error {
  constructor(
    readonly jobId: string,
    readonly reason: string,
  ) {
    super(`Job ${jobId} cannot be retried: ${reason}`);
    this.name = "JobNotRetryableError";
  }
}
