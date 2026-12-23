import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Job, JobMessage, JobRepository, JobStatus, JobStatusChanges } from "@fpp/shared";
import { createLogger } from "@fpp/shared/server";
import { HttpError } from "../../src/errors/http.errors.js";
import { createFileService } from "../../src/services/file.service.js";
import type { StorageService } from "../../src/types/service.types.js";
import { FAILED_JOB, JOB_ID } from "../fixtures/job.fixtures.js";

const createJobs = (initial: Job) => {
  let job = { ...initial };
  const repository: JobRepository = {
    get: async () => ({ ...job }),
    create: async () => job,
    listRecent: async () => ({ jobs: [job] }),
    async updateStatus(_jobId: string, to: JobStatus, changes: JobStatusChanges = {}) {
      job = { ...job, ...changes, status: to };
      return { ...job };
    },
    async startRetry() {
      const { errorReason: _reason, failureStage: _stage, ...rest } = job;
      job = { ...rest, status: "pending", attempt: job.attempt + 1 };
      return { ...job };
    },
  };
  return { repository, current: () => job };
};

const storage: StorageService = {
  presignUpload: async () => ({ url: "", method: "PUT", headers: {}, expiresAt: "" }),
  presignDownload: async () => ({ url: "", method: "GET", headers: {}, expiresAt: "" }),
};

const logger = createLogger("api-test", "silent");

describe("file service retry", () => {
  it("sends a message for the new attempt", async () => {
    const jobs = createJobs(FAILED_JOB);
    const sent: JobMessage[] = [];
    const files = createFileService({ jobs: jobs.repository, storage, logger, queue: { sendJob: async (m) => void sent.push(m) } });

    const { job } = await files.retryJob(JOB_ID);

    assert.equal(job.status, "pending");
    assert.deepEqual(sent, [{ jobId: JOB_ID, attempt: 2 }]);
  });

  it("sets the job back to failed when the message cannot be sent", async () => {
    const jobs = createJobs(FAILED_JOB);
    const queue = {
      sendJob: async () => {
        throw new Error("queue down");
      },
    };
    const files = createFileService({ jobs: jobs.repository, storage, logger, queue });

    await assert.rejects(files.retryJob(JOB_ID), (error: unknown) => error instanceof HttpError && error.statusCode === 503);
    assert.equal(jobs.current().status, "failed");
    assert.equal(jobs.current().failureStage, "processing");
    assert.equal(jobs.current().attempt, 2);
  });
});
