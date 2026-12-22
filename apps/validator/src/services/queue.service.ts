import { SendMessageCommand } from "@aws-sdk/client-sqs";
import type { QueueService, QueueServiceOptions } from "../types/service.types.js";

export const createQueueService = ({ client, queueUrl }: QueueServiceOptions): QueueService => ({
  async sendJob(message) {
    await client.send(new SendMessageCommand({ QueueUrl: queueUrl, MessageBody: JSON.stringify(message) }));
  },
});
