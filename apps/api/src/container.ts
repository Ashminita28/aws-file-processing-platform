import {
  createDynamoDocumentClient,
  createJobQueuePublisher,
  createJobRepository,
  createLogger,
  createS3Client,
  createSqsClient,
} from "@fpp/shared/server";
import { SERVICE_NAME } from "./constants/http.constants.js";
import type { ApiEnv } from "./types/env.types.js";
import type { AppServices } from "./types/service.types.js";
import { createFileService } from "./services/file.service.js";
import { createStorageService } from "./services/storage.service.js";

export const createServices = (env: ApiEnv): AppServices => {
  const logger = createLogger(SERVICE_NAME, env.LOG_LEVEL);
  const aws = { region: env.AWS_REGION, endpointUrl: env.AWS_ENDPOINT_URL };

  const jobs = createJobRepository(createDynamoDocumentClient(aws), env.JOBS_TABLE);
  const storage = createStorageService({
    signer: createS3Client({ ...aws, endpointUrl: env.S3_PRESIGN_ENDPOINT ?? env.AWS_ENDPOINT_URL }),
    uploadsBucket: env.UPLOADS_BUCKET,
    outputsBucket: env.OUTPUTS_BUCKET,
  });

  const queue = createJobQueuePublisher({ client: createSqsClient(aws), queueUrl: env.JOB_QUEUE_URL });

  return {
    logger,
    files: createFileService({ jobs, storage, queue, logger }),
    originVerifySecret: env.ORIGIN_VERIFY_SECRET,
  };
};
