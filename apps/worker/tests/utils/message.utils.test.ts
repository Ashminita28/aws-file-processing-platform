import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { InvalidMessageError } from "../../src/errors/message.errors.js";
import { parseJobMessage, toReceivedMessage } from "../../src/utils/message.utils.js";
import { JOB_ID } from "../fixtures/job.fixtures.js";
import { buildMessage } from "../fixtures/message.fixtures.js";

describe("toReceivedMessage", () => {
  it("reads the receive count from the message attributes", () => {
    const message = toReceivedMessage({
      MessageId: "m",
      ReceiptHandle: "r",
      Body: "{}",
      Attributes: { ApproximateReceiveCount: "3" },
    });
    assert.equal(message?.receiveCount, 3);
  });

  it("ignores a message without a receipt handle", () => {
    assert.equal(toReceivedMessage({ MessageId: "m" }), undefined);
  });
});

describe("parseJobMessage", () => {
  it("returns the job id and attempt", () => {
    assert.deepEqual(parseJobMessage(buildMessage()), { jobId: JOB_ID, attempt: 1 });
  });

  it("rejects a body that is not JSON", () => {
    assert.throws(() => parseJobMessage(buildMessage({ body: "hello" })), InvalidMessageError);
  });

  it("rejects a body without a valid job id", () => {
    assert.throws(() => parseJobMessage(buildMessage({ body: '{"jobId":"x","attempt":1}' })), InvalidMessageError);
  });
});
