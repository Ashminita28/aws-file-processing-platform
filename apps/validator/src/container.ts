import { createDynamoDocumentClient, createJobRepository, createLogger, createS3Client, createSqsClient } from "@fpp/shared/server";
import { SERVICE_NAME } from "./constants/validator.constants.js";
import { createQueueService } from "./services/queue.service.js";
import { createStorageService } from "./services/storage.service.js";
import { createUploadValidator } from "./services/upload-validator.service.js";
import type { ValidatorEnv } from "./types/env.types.js";
import type { ValidatorServices } from "./types/service.types.js";

export const createServices = (env: ValidatorEnv): ValidatorServices => {
  const logger = createLogger(SERVICE_NAME, env.LOG_LEVEL);
  const aws = { region: env.AWS_REGION, endpointUrl: env.AWS_ENDPOINT_URL };

  const validator = createUploadValidator({
    jobs: createJobRepository(createDynamoDocumentClient(aws), env.JOBS_TABLE),
    storage: createStorageService(createS3Client(aws)),
    queue: createQueueService({ client: createSqsClient(aws), queueUrl: env.JOB_QUEUE_URL }),
    logger,
  });

  return { logger, validator };
};
