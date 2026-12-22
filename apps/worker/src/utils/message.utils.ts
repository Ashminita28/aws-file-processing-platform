import type { Message } from "@aws-sdk/client-sqs";
import { jobMessageSchema } from "@fpp/shared/server";
import type { JobMessage } from "@fpp/shared";
import { RECEIVE_COUNT_ATTRIBUTE } from "../constants/message.constants.js";
import { InvalidMessageError } from "../errors/message.errors.js";
import type { ReceivedMessage } from "../types/message.types.js";

export const toReceivedMessage = (message: Message): ReceivedMessage | undefined => {
  if (!message.MessageId || !message.ReceiptHandle) return undefined;
  return {
    messageId: message.MessageId,
    receiptHandle: message.ReceiptHandle,
    body: message.Body ?? "",
    receiveCount: Number(message.Attributes?.[RECEIVE_COUNT_ATTRIBUTE] ?? 1),
  };
};

export const parseJobMessage = (message: ReceivedMessage): JobMessage => {
  let body: unknown;
  try {
    body = JSON.parse(message.body);
  } catch {
    throw new InvalidMessageError(message.messageId, "body is not JSON");
  }
  const result = jobMessageSchema.safeParse(body);
  if (!result.success) throw new InvalidMessageError(message.messageId, result.error.issues[0]?.message ?? "invalid");
  return result.data;
};
