import { JobStatusConflictError, type Job, type JobRepository, type JobStatus, type JobStatusChanges } from "@fpp/shared";
import { createLogger } from "@fpp/shared/server";
import type { ProcessedOutput } from "../../src/types/processor.types.js";
import type { StorageService } from "../../src/types/service.types.js";

export const silentLogger = createLogger("worker-test", "silent");

export interface FakeJobRepository extends JobRepository {
  current(): Job | undefined;
}

export const createFakeJobRepository = (initial?: Job): FakeJobRepository => {
  let job = initial && { ...initial };
  return {
    current: () => job,
    get: async () => job && { ...job },
    create: async () => {
      throw new Error("not used");
    },
    listRecent: async () => ({ jobs: job ? [job] : [] }),
    async updateStatus(jobId: string, to: JobStatus, changes: JobStatusChanges = {}) {
      if (!job) throw new Error("missing");
      if (job.status === "completed") throw new JobStatusConflictError(jobId, job.status, to);
      job = { ...job, ...changes, status: to };
      return { ...job };
    },
    startRetry: async () => {
      throw new Error("not used");
    },
  };
};

export interface FakeStorage extends StorageService {
  written: Map<string, ProcessedOutput>;
}

export const createFakeStorage = (source: Uint8Array | Error): FakeStorage => {
  const written = new Map<string, ProcessedOutput>();
  return {
    written,
    async readUpload() {
      if (source instanceof Error) throw source;
      return source;
    },
    async writeOutput(key, output) {
      written.set(key, output);
    },
  };
};
