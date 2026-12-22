import { DeleteMessageCommand, ReceiveMessageCommand } from "@aws-sdk/client-sqs";
import { MAX_MESSAGES_PER_RECEIVE, RECEIVE_WAIT_TIME_SECONDS } from "../constants/worker.constants.js";
import { RECEIVE_COUNT_ATTRIBUTE } from "../constants/message.constants.js";
import type { ReceivedMessage } from "../types/message.types.js";
import type { QueueService, QueueServiceOptions } from "../types/service.types.js";
import { toReceivedMessage } from "../utils/message.utils.js";

export const createQueueService = ({ client, queueUrl }: QueueServiceOptions): QueueService => ({
  async receive(signal) {
    const { Messages = [] } = await client.send(
      new ReceiveMessageCommand({
        QueueUrl: queueUrl,
        MaxNumberOfMessages: MAX_MESSAGES_PER_RECEIVE,
        WaitTimeSeconds: RECEIVE_WAIT_TIME_SECONDS,
        MessageSystemAttributeNames: [RECEIVE_COUNT_ATTRIBUTE],
      }),
      { abortSignal: signal },
    );
    return Messages.map(toReceivedMessage).filter((message): message is ReceivedMessage => message !== undefined);
  },

  async delete(message) {
    await client.send(new DeleteMessageCommand({ QueueUrl: queueUrl, ReceiptHandle: message.receiptHandle }));
  },
});
