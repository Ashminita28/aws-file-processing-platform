import { FAILURE_STAGE, JOB_STATUS, JobStatusConflictError, parseJobIdFromUploadKey, type Job } from "@fpp/shared";
import { withJobId, type Logger } from "@fpp/shared/server";
import { SIGNATURE_BYTES } from "../constants/file-signature.constants.js";
import { VALIDATION_OUTCOME } from "../constants/validator.constants.js";
import type { UploadedObject } from "../types/object-created.types.js";
import type { UploadValidator, UploadValidatorOptions } from "../types/service.types.js";
import type { ValidationOutcome } from "../types/validation.types.js";
import { getContentProblem, getSizeProblem } from "../utils/validation.utils.js";

export const createUploadValidator = ({ jobs, storage, queue, logger }: UploadValidatorOptions): UploadValidator => {
  const getIgnoreReason = (job: Job | undefined, key: string): string | undefined => {
    if (!job) return "Job not found";
    if (job.uploadKey !== key) return "Object key does not match the job's upload key";
    if (job.status !== JOB_STATUS.pending) return "Job is not pending";
    return undefined;
  };

  const findProblem = async (job: Job, object: UploadedObject): Promise<string | undefined> =>
    getSizeProblem(job, object.size) ?? getContentProblem(job, await storage.readHeader(object, SIGNATURE_BYTES));

  const reject = async (job: Job, reason: string, log: Logger): Promise<ValidationOutcome> => {
    try {
      await jobs.updateStatus(job.jobId, JOB_STATUS.failed, { errorReason: reason, failureStage: FAILURE_STAGE.validation });
    } catch (error) {
      if (!(error instanceof JobStatusConflictError)) throw error;
      log.info({ status: error.currentStatus }, "Job changed before it could be rejected");
      return VALIDATION_OUTCOME.ignored;
    }
    log.warn({ reason }, "Upload rejected");
    return VALIDATION_OUTCOME.rejected;
  };

  return {
    async validate(object) {
      const jobId = parseJobIdFromUploadKey(object.key);
      if (!jobId) {
        logger.warn({ key: object.key }, "Object is not an upload");
        return VALIDATION_OUTCOME.ignored;
      }

      const log = withJobId(logger, jobId).child({ key: object.key, size: object.size });
      const job = await jobs.get(jobId);
      const ignoreReason = getIgnoreReason(job, object.key);
      if (!job || ignoreReason) {
        log.info({ status: job?.status }, ignoreReason);
        return VALIDATION_OUTCOME.ignored;
      }

      const problem = await findProblem(job, object);
      if (problem) return reject(job, problem, log);

      await queue.sendJob({ jobId, attempt: job.attempt });
      log.info({ attempt: job.attempt }, "Job queued");
      return VALIDATION_OUTCOME.queued;
    },
  };
};
