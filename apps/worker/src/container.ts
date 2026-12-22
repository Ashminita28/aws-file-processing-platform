import { createDynamoDocumentClient, createJobRepository, createLogger, createS3Client, createSqsClient } from "@fpp/shared/server";
import { SERVICE_NAME } from "./constants/worker.constants.js";
import { createMessageHandler } from "./services/message-handler.service.js";
import { createPoller } from "./services/poller.service.js";
import { createQueueService } from "./services/queue.service.js";
import { createStorageService } from "./services/storage.service.js";
import type { WorkerEnv } from "./types/env.types.js";
import type { WorkerServices } from "./types/service.types.js";

export const createServices = (env: WorkerEnv): WorkerServices => {
  const logger = createLogger(SERVICE_NAME, env.LOG_LEVEL);
  const aws = { region: env.AWS_REGION, endpointUrl: env.AWS_ENDPOINT_URL };

  const jobs = createJobRepository(createDynamoDocumentClient(aws), env.JOBS_TABLE);
  const storage = createStorageService({
    client: createS3Client(aws),
    uploadsBucket: env.UPLOADS_BUCKET,
    outputsBucket: env.OUTPUTS_BUCKET,
  });
  const queue = createQueueService({ client: createSqsClient(aws), queueUrl: env.JOB_QUEUE_URL });
  const handler = createMessageHandler({ jobs, storage, logger });

  return { logger, poller: createPoller({ queue, handler, logger }) };
};
