import { CfnOutput, Stack, type StackProps } from "aws-cdk-lib";
import type { Table } from "aws-cdk-lib/aws-dynamodb";
import type { Bucket } from "aws-cdk-lib/aws-s3";
import type { Construct } from "constructs";
import { OUTPUT_NAMES } from "../constants/stack.constants.js";
import { FileBuckets } from "../constructs/file-buckets.construct.js";
import { JobsTable } from "../constructs/jobs-table.construct.js";

export class DataStack extends Stack {
  readonly uploadsBucket: Bucket;
  readonly outputsBucket: Bucket;
  readonly jobsTable: Table;

  constructor(scope: Construct, id: string, props: StackProps) {
    super(scope, id, props);

    const buckets = new FileBuckets(this, "FileBuckets");
    this.uploadsBucket = buckets.uploads;
    this.outputsBucket = buckets.outputs;
    this.jobsTable = new JobsTable(this, "JobsTable").table;

    new CfnOutput(this, OUTPUT_NAMES.uploadsBucket, { value: this.uploadsBucket.bucketName });
    new CfnOutput(this, OUTPUT_NAMES.outputsBucket, { value: this.outputsBucket.bucketName });
    new CfnOutput(this, OUTPUT_NAMES.jobsTable, { value: this.jobsTable.tableName });
  }
}
