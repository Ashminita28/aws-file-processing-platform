import { MAX_UPLOAD_BYTES, type Job } from "@fpp/shared";
import { matchesSignature } from "./file-signature.utils.js";

export const getSizeProblem = (job: Job, size: number): string | undefined => {
  if (size > MAX_UPLOAD_BYTES) return `File is ${size} bytes, above the ${MAX_UPLOAD_BYTES} byte limit`;
  if (size !== job.size) return `File is ${size} bytes, but ${job.size} bytes were declared`;
  return undefined;
};

export const getContentProblem = (job: Job, header: Uint8Array): string | undefined =>
  matchesSignature(header, job.contentType) ? undefined : `File content is not a valid ${job.contentType} file`;
