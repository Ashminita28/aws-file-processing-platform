import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createPoller } from "../../src/services/poller.service.js";
import type { MessageOutcome, ReceivedMessage } from "../../src/types/message.types.js";
import type { QueueService } from "../../src/types/service.types.js";
import { buildMessage } from "../fixtures/message.fixtures.js";
import { silentLogger } from "../fixtures/service.fixtures.js";

const runOnce = async (outcome: MessageOutcome) => {
  const deleted: ReceivedMessage[] = [];
  let poller: ReturnType<typeof createPoller>;
  const queue: QueueService = {
    receive: async () => [buildMessage()],
    delete: async (message) => {
      deleted.push(message);
    },
  };
  poller = createPoller({
    queue,
    handler: {
      handle: async () => {
        poller.stop();
        return outcome;
      },
    },
    logger: silentLogger,
  });
  await poller.run();
  return deleted;
};

describe("poller", () => {
  it("deletes a message after it completes", async () => {
    assert.equal((await runOnce("completed")).length, 1);
  });

  it("deletes a message that was skipped", async () => {
    assert.equal((await runOnce("skipped")).length, 1);
  });

  it("keeps a failed message on the queue for another attempt", async () => {
    assert.equal((await runOnce("failed")).length, 0);
  });

  it("finishes the current message before stopping", async () => {
    const deleted = await runOnce("completed");
    assert.equal(deleted[0]?.messageId, "message-1");
  });
});
