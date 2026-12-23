import type { LifecycleRule } from "aws-cdk-lib/aws-s3";
import { INCOMPLETE_UPLOAD_EXPIRATION, OBJECT_EXPIRATION } from "../constants/storage.constants.js";

export const toExpiryLifecycleRule = (prefix: string): LifecycleRule => ({
  id: "ExpireTestFiles",
  prefix,
  expiration: OBJECT_EXPIRATION,
  abortIncompleteMultipartUploadAfter: INCOMPLETE_UPLOAD_EXPIRATION,
});
