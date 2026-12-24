import type { ServiceResources, TaskEndpointEnv } from "../types/service.types.js";

export const toTaskEnvironment = (
  region: string,
  { uploadsBucket, outputsBucket, jobsTable, jobQueue }: ServiceResources,
  { awsEndpointUrl }: TaskEndpointEnv,
  logLevel: string,
): Record<string, string> => ({
  AWS_REGION: region,
  UPLOADS_BUCKET: uploadsBucket.bucketName,
  OUTPUTS_BUCKET: outputsBucket.bucketName,
  JOBS_TABLE: jobsTable.tableName,
  JOB_QUEUE_URL: jobQueue.queueUrl,
  LOG_LEVEL: logLevel,
  ...(awsEndpointUrl ? { AWS_ENDPOINT_URL: awsEndpointUrl } : {}),
});
