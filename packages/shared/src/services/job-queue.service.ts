import { SendMessageCommand } from "@aws-sdk/client-sqs";
import type { JobQueuePublisher, JobQueuePublisherOptions } from "../types/job-queue.types.js";

export const createJobQueuePublisher = ({ client, queueUrl }: JobQueuePublisherOptions): JobQueuePublisher => ({
  async sendJob(message) {
    await client.send(new SendMessageCommand({ QueueUrl: queueUrl, MessageBody: JSON.stringify(message) }));
  },
});
