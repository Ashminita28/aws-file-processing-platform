import type { StackProps } from "aws-cdk-lib";
import type { ITable } from "aws-cdk-lib/aws-dynamodb";
import type { IBucket } from "aws-cdk-lib/aws-s3";
import type { IQueue } from "aws-cdk-lib/aws-sqs";

export interface ValidatorResources {
  uploadsBucket: IBucket;
  jobsTable: ITable;
  jobQueue: IQueue;
}

export type ProcessingStackProps = StackProps & ValidatorResources;
