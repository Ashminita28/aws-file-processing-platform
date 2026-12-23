import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { S3Client } from "@aws-sdk/client-s3";
import { SQSClient } from "@aws-sdk/client-sqs";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import type { AwsClientConfig } from "../types/aws.types.js";
import { toEndpointOptions } from "../utils/aws.utils.js";

export const createS3Client = ({ region, endpointUrl }: AwsClientConfig): S3Client =>
  new S3Client({
    region,
    ...toEndpointOptions(endpointUrl),
    forcePathStyle: Boolean(endpointUrl),
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });

export const createDynamoDocumentClient = ({ region, endpointUrl }: AwsClientConfig): DynamoDBDocumentClient =>
  DynamoDBDocumentClient.from(new DynamoDBClient({ region, ...toEndpointOptions(endpointUrl) }), {
    marshallOptions: { removeUndefinedValues: true },
  });

export const createSqsClient = ({ region, endpointUrl }: AwsClientConfig): SQSClient =>
  new SQSClient({ region, ...toEndpointOptions(endpointUrl) });
