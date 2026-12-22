export const PROJECT_PREFIX = "Fpp";

export const STACK_NAMES = {
  data: `${PROJECT_PREFIX}DataStack`,
} as const;


export const OUTPUT_NAMES = {
  uploadsBucket: "UploadsBucketName",
  outputsBucket: "OutputsBucketName",
  jobsTable: "JobsTableName",
} as const;
