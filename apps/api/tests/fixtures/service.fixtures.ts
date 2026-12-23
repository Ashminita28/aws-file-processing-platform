import { JobNotFoundError, JobNotRetryableError, JobStatusConflictError } from "@fpp/shared";
import { createLogger } from "@fpp/shared/server";
import type { AppServices, FileService } from "../../src/types/service.types.js";
import { JOB_ID, PENDING_JOB, REJECTED_JOB_ID, RUNNING_JOB_ID } from "./job.fixtures.js";

const presigned = (method: "PUT" | "GET") => ({ url: `http://storage.test/${method}`, method, headers: {}, expiresAt: "" });

export const fakeFileService: FileService = {
  createUpload: async () => ({ job: PENDING_JOB, upload: presigned("PUT") }),
  getJob: async (jobId) => {
    if (jobId !== JOB_ID) throw new JobNotFoundError(jobId);
    return PENDING_JOB;
  },
  listJobs: async () => ({ jobs: [PENDING_JOB] }),
  getDownload: async () => ({ download: presigned("GET") }),
  retryJob: async (jobId) => {
    if (jobId === RUNNING_JOB_ID) throw new JobStatusConflictError(jobId, "processing", "pending");
    if (jobId === REJECTED_JOB_ID) throw new JobNotRetryableError(jobId, "the file was rejected by validation");
    return { job: { ...PENDING_JOB, attempt: 2 } };
  },
};

export const fakeServices: AppServices = {
  logger: createLogger("api-test", "silent"),
  files: fakeFileService,
};
