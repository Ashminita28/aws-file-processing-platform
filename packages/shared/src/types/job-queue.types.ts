import type { SQSClient } from "@aws-sdk/client-sqs";
import type { JobMessage } from "./job-message.types.js";

export interface JobQueuePublisher {
  sendJob(message: JobMessage): Promise<void>;
}

export interface JobQueuePublisherOptions {
  client: SQSClient;
  queueUrl: string;
}
