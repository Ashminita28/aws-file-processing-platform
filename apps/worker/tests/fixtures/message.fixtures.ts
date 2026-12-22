import type { ReceivedMessage } from "../../src/types/message.types.js";
import { JOB_ID } from "./job.fixtures.js";

export const buildMessage = (overrides: Partial<ReceivedMessage> = {}): ReceivedMessage => ({
  messageId: "message-1",
  receiptHandle: "receipt-1",
  body: JSON.stringify({ jobId: JOB_ID, attempt: 1 }),
  receiveCount: 1,
  ...overrides,
});
