import { FAILURE_STAGE, JOB_STATUS, JobStatusConflictError, MAX_RECEIVE_COUNT, toOutputKey, type Job } from "@fpp/shared";
import { withJobId, type Logger } from "@fpp/shared/server";
import { MESSAGE_OUTCOME } from "../constants/message.constants.js";
import type { MessageOutcome, ReceivedMessage } from "../types/message.types.js";
import type { MessageHandler, MessageHandlerOptions } from "../types/service.types.js";
import { toErrorReason } from "../utils/error.utils.js";
import { parseJobMessage } from "../utils/message.utils.js";
import { getProcessor } from "./processor.service.js";

export const createMessageHandler = ({ jobs, storage, logger }: MessageHandlerOptions): MessageHandler => {
  const getSkipReason = (job: Job | undefined, attempt: number): string | undefined => {
    if (!job) return "Job not found";
    if (job.status === JOB_STATUS.completed) return "Job already completed";
    if (job.status === JOB_STATUS.failed) return "Job already failed";
    if (job.attempt !== attempt) return "Message is from an earlier attempt";
    return undefined;
  };

  const processJob = async (job: Job, log: Logger): Promise<void> => {
    const startedAt = Date.now();
    await jobs.updateStatus(job.jobId, JOB_STATUS.processing);
    log.info("Job processing started");

    const source = await storage.readUpload(job.uploadKey);
    const output = await getProcessor(job.kind)(source, job);
    const outputKey = toOutputKey(job.jobId, output.fileName);
    await storage.writeOutput(outputKey, output);

    await jobs.updateStatus(job.jobId, JOB_STATUS.completed, { outputKey });
    log.info({ outputKey, durationMs: Date.now() - startedAt }, "Job completed");
  };

  const markFailed = async (jobId: string, error: unknown, log: Logger): Promise<void> => {
    try {
      await jobs.updateStatus(jobId, JOB_STATUS.failed, { errorReason: toErrorReason(error), failureStage: FAILURE_STAGE.processing });
      log.warn("Job marked failed after the last attempt");
    } catch (updateError) {
      log.error({ err: updateError }, "Could not mark job failed");
    }
  };

  const handle = async (message: ReceivedMessage): Promise<MessageOutcome> => {
    let jobId: string;
    let attempt: number;
    try {
      ({ jobId, attempt } = parseJobMessage(message));
    } catch (error) {
      logger.error({ err: error, messageId: message.messageId }, "Invalid job message");
      return MESSAGE_OUTCOME.failed;
    }

    const log = withJobId(logger, jobId).child({ messageId: message.messageId, attempt, receiveCount: message.receiveCount });

    try {
      const job = await jobs.get(jobId);
      const skipReason = getSkipReason(job, attempt);
      if (!job || skipReason) {
        log.info({ status: job?.status }, skipReason);
        return MESSAGE_OUTCOME.skipped;
      }

      await processJob(job, log);
      return MESSAGE_OUTCOME.completed;
    } catch (error) {
      if (error instanceof JobStatusConflictError && error.currentStatus === JOB_STATUS.completed) {
        log.info("Job completed by another delivery");
        return MESSAGE_OUTCOME.skipped;
      }

      log.error({ err: error }, "Job processing failed");
      if (message.receiveCount >= MAX_RECEIVE_COUNT) await markFailed(jobId, error, log);
      return MESSAGE_OUTCOME.failed;
    }
  };

  return { handle };
};
