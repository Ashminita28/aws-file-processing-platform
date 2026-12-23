import type { Job, JobMessage, JobRepository, JobStatus, JobStatusChanges } from "@fpp/shared";
import { createLogger } from "@fpp/shared/server";
import type { JobQueuePublisher } from "@fpp/shared/server";
import type { StorageService } from "../../src/types/service.types.js";

export const silentLogger = createLogger("validator-test", "silent");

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
    async updateStatus(_jobId: string, to: JobStatus, changes: JobStatusChanges = {}) {
      if (!job) throw new Error("missing");
      job = { ...job, ...changes, status: to };
      return { ...job };
    },
    startRetry: async () => {
      throw new Error("not used");
    },
  };
};

export const createFakeStorage = (header: Uint8Array): StorageService & { reads: number } => {
  const storage = {
    reads: 0,
    async readHeader() {
      storage.reads += 1;
      return header;
    },
  };
  return storage;
};

export const createFakeQueue = (): JobQueuePublisher & { sent: JobMessage[] } => {
  const sent: JobMessage[] = [];
  return {
    sent,
    async sendJob(message) {
      sent.push(message);
    },
  };
};
