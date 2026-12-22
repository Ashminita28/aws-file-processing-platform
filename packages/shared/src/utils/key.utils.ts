import { JOB_KEY_PREFIX } from "../constants/jobs-table.constants.js";
import { OUTPUTS_PREFIX, UPLOAD_KEY_PATTERN, UPLOAD_OBJECT_NAME, UPLOADS_PREFIX } from "../constants/storage.constants.js";

export const toJobPartitionKey = (jobId: string): string => `${JOB_KEY_PREFIX}${jobId}`;


export const toRecentJobsSortKey = (createdAt: string, jobId: string): string => `${createdAt}#${jobId}`;

export const toUploadKey = (jobId: string, extension: string): string =>
  `${UPLOADS_PREFIX}${jobId}/${UPLOAD_OBJECT_NAME}.${extension}`;

export const toOutputKey = (jobId: string, fileName: string): string => `${OUTPUTS_PREFIX}${jobId}/${fileName}`;

export const parseJobIdFromUploadKey = (key: string): string | undefined => UPLOAD_KEY_PATTERN.exec(key)?.[1];
