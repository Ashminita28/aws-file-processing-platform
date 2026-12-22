import { randomUUID } from "node:crypto";
import { JOB_STATUS, JobNotFoundError, getFileTypeInfo, toUploadKey, type Job } from "@fpp/shared";
import { withJobId } from "@fpp/shared/server";
import { ERROR_CODE, HTTP_STATUS } from "../constants/error.constants.js";
import { HttpError } from "../errors/http.errors.js";
import type { FileService, FileServiceOptions } from "../types/service.types.js";
import { toOutputFileName } from "../utils/file-name.utils.js";

export const createFileService = ({ jobs, storage, logger }: FileServiceOptions): FileService => {
  const getJob = async (jobId: string): Promise<Job> => {
    const job = await jobs.get(jobId);
    if (!job) throw new JobNotFoundError(jobId);
    return job;
  };

  return {
    getJob,

    async createUpload({ fileName, contentType, size }) {
      const jobId = randomUUID();
      const { extension, kind } = getFileTypeInfo(contentType);
      const uploadKey = toUploadKey(jobId, extension);

      const job = await jobs.create({ jobId, fileName, contentType, size, kind, uploadKey });
      const upload = await storage.presignUpload({ key: uploadKey, contentType, size });

      withJobId(logger, jobId).info({ fileName, contentType, size, uploadKey }, "Job created");
      return { job, upload };
    },

    listJobs: (query) => jobs.listRecent(query),

    async getDownload(jobId) {
      const job = await getJob(jobId);
      if (job.status !== JOB_STATUS.completed || !job.outputKey) {
        throw new HttpError(
          HTTP_STATUS.conflict,
          ERROR_CODE.outputNotReady,
          `Job ${jobId} has no output yet (status: ${job.status})`,
        );
      }

      const fileName = toOutputFileName(job.fileName, job.outputKey);
      const download = await storage.presignDownload({ key: job.outputKey, fileName });

      withJobId(logger, jobId).info({ outputKey: job.outputKey }, "Download URL issued");
      return { download };
    },
  };
};
