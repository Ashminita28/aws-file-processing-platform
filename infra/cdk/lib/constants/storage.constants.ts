import { Duration, RemovalPolicy } from "aws-cdk-lib";
import { BlockPublicAccess, BucketEncryption, type BucketProps } from "aws-cdk-lib/aws-s3";
import { FILE_RETENTION_DAYS } from "@fpp/shared";


export const LOCAL_UPLOAD_ORIGINS = ["http://localhost:5173"];

export const UPLOAD_CORS_ALLOWED_HEADERS = ["content-type"];

export const UPLOAD_CORS_EXPOSED_HEADERS = ["etag"];

export const CORS_MAX_AGE_SECONDS = 3000;

export const OBJECT_EXPIRATION = Duration.days(FILE_RETENTION_DAYS);

export const INCOMPLETE_UPLOAD_EXPIRATION = Duration.days(1);

export const PRIVATE_BUCKET_PROPS: BucketProps = {
  blockPublicAccess: BlockPublicAccess.BLOCK_ALL,
  encryption: BucketEncryption.S3_MANAGED,
  removalPolicy: RemovalPolicy.DESTROY,
  autoDeleteObjects: true,
};
