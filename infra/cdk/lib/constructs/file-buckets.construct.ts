import { Bucket, HttpMethods } from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";
import { OUTPUTS_PREFIX, UPLOADS_PREFIX } from "@fpp/shared";
import {
  CORS_MAX_AGE_SECONDS,
  PRIVATE_BUCKET_PROPS,
  UPLOAD_CORS_ALLOWED_HEADERS,
  UPLOAD_CORS_EXPOSED_HEADERS,
} from "../constants/storage.constants.js";
import type { FileBucketsProps } from "../types/data.types.js";
import { toExpiryLifecycleRule } from "../utils/lifecycle.utils.js";

export class FileBuckets extends Construct {
  readonly uploads: Bucket;
  readonly outputs: Bucket;

  constructor(scope: Construct, id: string, { uploadOrigins }: FileBucketsProps) {
    super(scope, id);

    this.uploads = new Bucket(this, "Uploads", {
      ...PRIVATE_BUCKET_PROPS,
      eventBridgeEnabled: true,
      cors: [
        {
          allowedMethods: [HttpMethods.PUT],
          allowedOrigins: uploadOrigins,
          allowedHeaders: UPLOAD_CORS_ALLOWED_HEADERS,
          exposedHeaders: UPLOAD_CORS_EXPOSED_HEADERS,
          maxAge: CORS_MAX_AGE_SECONDS,
        },
      ],
      lifecycleRules: [toExpiryLifecycleRule(UPLOADS_PREFIX)],
    });

    this.outputs = new Bucket(this, "Outputs", {
      ...PRIVATE_BUCKET_PROPS,
      lifecycleRules: [toExpiryLifecycleRule(OUTPUTS_PREFIX)],
    });
  }
}
