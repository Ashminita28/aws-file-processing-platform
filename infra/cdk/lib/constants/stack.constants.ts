export const PROJECT_PREFIX = "Fpp";

export const STACK_NAMES = {
  data: `${PROJECT_PREFIX}DataStack`,
  processing: `${PROJECT_PREFIX}ProcessingStack`,
  ecr: `${PROJECT_PREFIX}EcrStack`,
  network: `${PROJECT_PREFIX}NetworkStack`,
} as const;

export const OUTPUT_NAMES = {
  uploadsBucket: "UploadsBucketName",
  outputsBucket: "OutputsBucketName",
  jobsTable: "JobsTableName",
  jobQueueUrl: "JobQueueUrl",
  jobDeadLetterQueueUrl: "JobDeadLetterQueueUrl",
  validatorFunction: "ValidatorFunctionName",
  validatorLogGroup: "ValidatorLogGroupName",
  apiRepositoryUri: "ApiRepositoryUri",
  workerRepositoryUri: "WorkerRepositoryUri",
  vpcId: "VpcId",
} as const;

export const OUTPUT_ENV_VARS: Readonly<Record<string, string>> = {
  [OUTPUT_NAMES.uploadsBucket]: "UPLOADS_BUCKET",
  [OUTPUT_NAMES.outputsBucket]: "OUTPUTS_BUCKET",
  [OUTPUT_NAMES.jobsTable]: "JOBS_TABLE",
  [OUTPUT_NAMES.jobQueueUrl]: "JOB_QUEUE_URL",
  [OUTPUT_NAMES.jobDeadLetterQueueUrl]: "JOB_DLQ_URL",
};
