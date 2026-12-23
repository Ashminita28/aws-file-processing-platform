import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Job } from "@fpp/shared";
import { canDownload, canRetry, hasUnfinishedJobs, upsertJob } from "../../src/utils/job.utils.js";

const job = (overrides: Partial<Job>): Job => ({
  jobId: "a",
  status: "pending",
  fileName: "photo.png",
  contentType: "image/png",
  size: 10,
  kind: "image",
  attempt: 1,
  uploadKey: "uploads/a/source.png",
  createdAt: "2026-12-23T10:00:00.000Z",
  updatedAt: "2026-12-23T10:00:00.000Z",
  ...overrides,
});

describe("job utils", () => {
  it("polls only while a job is pending or processing", () => {
    assert.equal(hasUnfinishedJobs([job({ status: "completed" }), job({ status: "failed" })]), false);
    assert.equal(hasUnfinishedJobs([job({ status: "completed" }), job({ status: "processing" })]), true);
  });

  it("offers retry only for processing failures", () => {
    assert.equal(canRetry(job({ status: "failed", failureStage: "processing" })), true);
    assert.equal(canRetry(job({ status: "failed", failureStage: "validation" })), false);
    assert.equal(canRetry(job({ status: "completed" })), false);
  });

  it("offers download only for completed jobs", () => {
    assert.equal(canDownload(job({ status: "completed" })), true);
    assert.equal(canDownload(job({ status: "processing" })), false);
  });

  it("replaces a job by id and keeps newest first", () => {
    const older = job({ jobId: "old", createdAt: "2026-12-23T09:00:00.000Z" });
    const newer = job({ jobId: "new", createdAt: "2026-12-23T11:00:00.000Z" });
    const result = upsertJob([older, newer], { ...older, status: "completed" });

    assert.deepEqual(result.map(({ jobId, status }) => [jobId, status]), [["new", "pending"], ["old", "completed"]]);
  });
});
