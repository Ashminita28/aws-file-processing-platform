import { MESSAGE_OUTCOME } from "../constants/message.constants.js";
import { RECEIVE_ERROR_BACKOFF_MS } from "../constants/worker.constants.js";
import type { ReceivedMessage } from "../types/message.types.js";
import type { Poller, PollerOptions } from "../types/service.types.js";
import { isAbortError, sleep } from "../utils/abort.utils.js";

export const createPoller = ({ queue, handler, logger }: PollerOptions): Poller => {
  const controller = new AbortController();
  const { signal } = controller;

  const receive = async (): Promise<ReceivedMessage[]> => {
    try {
      return await queue.receive(signal);
    } catch (error) {
      if (signal.aborted || isAbortError(error)) return [];
      logger.error({ err: error }, "Could not receive messages");
      await sleep(RECEIVE_ERROR_BACKOFF_MS, signal);
      return [];
    }
  };

  const settle = async (message: ReceivedMessage): Promise<void> => {
    const outcome = await handler.handle(message);
    if (outcome === MESSAGE_OUTCOME.failed) return;
    try {
      await queue.delete(message);
    } catch (error) {
      logger.error({ err: error, messageId: message.messageId }, "Could not delete message");
    }
  };

  return {
    async run() {
      logger.info("Polling for jobs");
      while (!signal.aborted) {
        for (const message of await receive()) await settle(message);
      }
      logger.info("Polling stopped");
    },

    stop() {
      controller.abort();
    },
  };
};
