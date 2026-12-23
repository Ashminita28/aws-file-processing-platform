import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createUploadValidator } from "../../src/services/upload-validator.service.js";
import { PNG_HEADER, TEXT_HEADER } from "../fixtures/file.fixtures.js";
import { buildJob, JOB_ID, UPLOAD_KEY } from "../fixtures/job.fixtures.js";
import { createFakeJobRepository, createFakeQueue, createFakeStorage, silentLogger } from "../fixtures/service.fixtures.js";

const upload = { bucket: "uploads", key: UPLOAD_KEY, size: 2048 };

const setup = (job = buildJob(), header = PNG_HEADER) => {
  const jobs = createFakeJobRepository(job);
  const storage = createFakeStorage(header);
  const queue = createFakeQueue();
  return { jobs, storage, queue, validator: createUploadValidator({ jobs, storage, queue, logger: silentLogger }) };
};

describe("upload validator", () => {
  it("queues a valid upload with the job's attempt", async () => {
    const { validator, queue, jobs } = setup(buildJob({ attempt: 2 }));

    assert.equal(await validator.validate(upload), "queued");
    assert.deepEqual(queue.sent, [{ jobId: JOB_ID, attempt: 2 }]);
    assert.equal(jobs.current()?.status, "pending");
  });

  it("marks a file with the wrong content failed and does not queue it", async () => {
    const { validator, queue, jobs } = setup(buildJob(), TEXT_HEADER);

    assert.equal(await validator.validate(upload), "rejected");
    assert.equal(queue.sent.length, 0);
    assert.equal(jobs.current()?.status, "failed");
    assert.equal(jobs.current()?.errorReason, "File content is not a valid image/png file");
    assert.equal(jobs.current()?.failureStage, "validation");
  });

  it("rejects a size mismatch without reading the file", async () => {
    const { validator, storage, jobs } = setup();

    assert.equal(await validator.validate({ ...upload, size: 99 }), "rejected");
    assert.equal(storage.reads, 0);
    assert.equal(jobs.current()?.status, "failed");
  });

  it("ignores a job that is no longer pending", async () => {
    const { validator, queue } = setup(buildJob({ status: "processing" }));

    assert.equal(await validator.validate(upload), "ignored");
    assert.equal(queue.sent.length, 0);
  });

  it("ignores an object outside the upload layout", async () => {
    const { validator, queue } = setup();

    assert.equal(await validator.validate({ ...upload, key: "uploads/readme.txt" }), "ignored");
    assert.equal(queue.sent.length, 0);
  });

  it("ignores an object whose key differs from the job's upload key", async () => {
    const { validator } = setup();
    assert.equal(await validator.validate({ ...upload, key: `uploads/${JOB_ID}/source.pdf` }), "ignored");
  });
});
