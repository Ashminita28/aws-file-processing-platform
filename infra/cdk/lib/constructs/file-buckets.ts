import { RemovalPolicy } from "aws-cdk-lib";
import { BlockPublicAccess, Bucket, BucketEncryption, HttpMethods, type LifecycleRule } from "aws-cdk-lib/aws-s3";
import { Construct } from "constructs";
import { OUTPUTS_PREFIX, UPLOADS_PREFIX } from "@fpp/shared";
import {
  CORS_MAX_AGE_SECONDS,
  INCOMPLETE_UPLOAD_EXPIRATION,
  OBJECT_EXPIRATION,
  UPLOAD_CORS_ORIGINS,
} from "../constants/storage.js";

const expireTestFiles = (prefix: string): LifecycleRule => ({
  id: "ExpireTestFiles",
  prefix,
  expiration: OBJECT_EXPIRATION,
  abortIncompleteMultipartUploadAfter: INCOMPLETE_UPLOAD_EXPIRATION,
});


const privateBucketProps = {
  blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
  encryption: BucketEncryption.S3_MANAGED,
  removalPolicy: RemovalPolicy.DESTROY,
  autoDeleteObjects: true,
} as const;


export class FileBuckets extends Construct {
  readonly uploads: Bucket;
  readonly outputs: Bucket;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    this.uploads = new Bucket(this, "Uploads", {
      ...privateBucketProps,
      eventBridgeEnabled: true,
      cors: [
        {
          allowedMethods: [HttpMethods.PUT],
          allowedOrigins: UPLOAD_CORS_ORIGINS,
          allowedHeaders: ["content-type"],
          exposedHeaders: ["etag"],
          maxAge: CORS_MAX_AGE_SECONDS,
        },
      ],
      lifecycleRules: [expireTestFiles(UPLOADS_PREFIX)],
    });

    this.outputs = new Bucket(this, "Outputs", {
      ...privateBucketProps,
      lifecycleRules: [expireTestFiles(OUTPUTS_PREFIX)],
    });
  }
}
