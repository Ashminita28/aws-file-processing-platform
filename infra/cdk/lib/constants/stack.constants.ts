export const PROJECT_PREFIX = "Fpp";

export const STACK_NAMES = {
  data: `${PROJECT_PREFIX}DataStack`,
} as const;

export const OUTPUT_NAMES = {
  uploadsBucket: "UploadsBucketName",
  outputsBucket: "OutputsBucketName",
  jobsTable: "JobsTableName",
} as const;

export const OUTPUT_ENV_VARS: Readonly<Record<string, string>> = {
  [OUTPUT_NAMES.uploadsBucket]: "UPLOADS_BUCKET",
  [OUTPUT_NAMES.outputsBucket]: "OUTPUTS_BUCKET",
  [OUTPUT_NAMES.jobsTable]: "JOBS_TABLE",
};
