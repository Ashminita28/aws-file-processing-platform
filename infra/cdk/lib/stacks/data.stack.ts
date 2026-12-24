import { CfnOutput, Stack, type StackProps } from "aws-cdk-lib";
import type { Table } from "aws-cdk-lib/aws-dynamodb";
import type { Bucket } from "aws-cdk-lib/aws-s3";
import type { Queue } from "aws-cdk-lib/aws-sqs";
import type { Construct } from "constructs";
import { OUTPUT_NAMES } from "../constants/stack.constants.js";
import { getUploadOrigins } from "../utils/upload-origins.utils.js";
import { FileBuckets } from "../constructs/file-buckets.construct.js";
import { JobQueue } from "../constructs/job-queue.construct.js";
import { JobsTable } from "../constructs/jobs-table.construct.js";

export class DataStack extends Stack {
  readonly uploadsBucket: Bucket;
  readonly outputsBucket: Bucket;
  readonly jobsTable: Table;
  readonly jobQueue: Queue;
  readonly jobDeadLetterQueue: Queue;

  constructor(scope: Construct, id: string, props: StackProps) {
    super(scope, id, props);

    const buckets = new FileBuckets(this, "FileBuckets", { uploadOrigins: getUploadOrigins(this.node) });
    this.uploadsBucket = buckets.uploads;
    this.outputsBucket = buckets.outputs;
    this.jobsTable = new JobsTable(this, "JobsTable").table;

    const queues = new JobQueue(this, "JobQueue");
    this.jobQueue = queues.queue;
    this.jobDeadLetterQueue = queues.deadLetterQueue;

    new CfnOutput(this, OUTPUT_NAMES.uploadsBucket, { value: this.uploadsBucket.bucketName });
    new CfnOutput(this, OUTPUT_NAMES.outputsBucket, { value: this.outputsBucket.bucketName });
    new CfnOutput(this, OUTPUT_NAMES.jobsTable, { value: this.jobsTable.tableName });
    new CfnOutput(this, OUTPUT_NAMES.jobQueueUrl, { value: this.jobQueue.queueUrl });
    new CfnOutput(this, OUTPUT_NAMES.jobDeadLetterQueueUrl, { value: this.jobDeadLetterQueue.queueUrl });
  }
}
