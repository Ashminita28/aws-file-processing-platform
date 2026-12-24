import type { TaskEndpointEnv } from "../types/service.types.js";


export const getTaskEndpointEnv = (): TaskEndpointEnv => ({
  awsEndpointUrl: process.env.TASK_AWS_ENDPOINT_URL || undefined,
  s3PresignEndpoint: process.env.TASK_S3_PRESIGN_ENDPOINT || undefined,
  imageRegistry: process.env.TASK_IMAGE_REGISTRY || undefined,
});
