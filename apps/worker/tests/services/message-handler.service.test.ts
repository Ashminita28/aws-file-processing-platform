import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createMessageHandler } from "../../src/services/message-handler.service.js";
import { createPng } from "../fixtures/file.fixtures.js";
import { buildJob, JOB_ID } from "../fixtures/job.fixtures.js";
import { buildMessage } from "../fixtures/message.fixtures.js";
import { createFakeJobRepository, createFakeStorage, silentLogger } from "../fixtures/service.fixtures.js";

const outputKey = `outputs/${JOB_ID}/thumbnail.png`;

describe("message handler", () => {
  it("processes a pending job and stores the output", async () => {
    const jobs = createFakeJobRepository(buildJob());
    const storage = createFakeStorage(await createPng(800, 800));
    const outcome = await createMessageHandler({ jobs, storage, logger: silentLogger }).handle(buildMessage());

    assert.equal(outcome, "completed");
    assert.equal(jobs.current()?.status, "completed");
    assert.equal(jobs.current()?.outputKey, outputKey);
    assert.ok(storage.written.has(outputKey));
  });

  it("skips a job that is already completed", async () => {
    const jobs = createFakeJobRepository(buildJob({ status: "completed", outputKey }));
    const storage = createFakeStorage(await createPng(10, 10));
    const outcome = await createMessageHandler({ jobs, storage, logger: silentLogger }).handle(buildMessage());

    assert.equal(outcome, "skipped");
    assert.equal(storage.written.size, 0);
  });

  it("skips a message from an earlier attempt", async () => {
    const jobs = createFakeJobRepository(buildJob({ attempt: 2 }));
    const storage = createFakeStorage(await createPng(10, 10));
    const outcome = await createMessageHandler({ jobs, storage, logger: silentLogger }).handle(buildMessage());

    assert.equal(outcome, "skipped");
    assert.equal(jobs.current()?.status, "pending");
  });

  it("skips a job that no longer exists", async () => {
    const handler = createMessageHandler({
      jobs: createFakeJobRepository(),
      storage: createFakeStorage(new Uint8Array()),
      logger: silentLogger,
    });
    assert.equal(await handler.handle(buildMessage()), "skipped");
  });

  it("leaves the job processing when an early attempt fails", async () => {
    const jobs = createFakeJobRepository(buildJob());
    const handler = createMessageHandler({ jobs, storage: createFakeStorage(new Error("boom")), logger: silentLogger });

    assert.equal(await handler.handle(buildMessage({ receiveCount: 2 })), "failed");
    assert.equal(jobs.current()?.status, "processing");
  });

  it("marks the job failed on the last attempt", async () => {
    const jobs = createFakeJobRepository(buildJob());
    const handler = createMessageHandler({ jobs, storage: createFakeStorage(new Error("boom")), logger: silentLogger });

    assert.equal(await handler.handle(buildMessage({ receiveCount: 3 })), "failed");
    assert.equal(jobs.current()?.status, "failed");
    assert.equal(jobs.current()?.errorReason, "boom");
    assert.equal(jobs.current()?.failureStage, "processing");
  });

  it("reports an invalid message as failed so it reaches the dead-letter queue", async () => {
    const handler = createMessageHandler({
      jobs: createFakeJobRepository(),
      storage: createFakeStorage(new Uint8Array()),
      logger: silentLogger,
    });
    assert.equal(await handler.handle(buildMessage({ body: "oops" })), "failed");
  });
});
