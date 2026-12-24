import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Job } from "@fpp/shared";
import {
  canDownload,
  canRetry,
  countByStatus,
  findFinishedJobs,
  hasUnfinishedJobs,
  upsertJob,
} from "../../src/utils/job.utils.js";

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

describe("findFinishedJobs", () => {
  it("returns jobs that were unfinished and now are completed or failed", () => {
    const before = [job({ jobId: "a", status: "processing" }), job({ jobId: "b", status: "pending" })];
    const after = [job({ jobId: "a", status: "completed" }), job({ jobId: "b", status: "processing" })];
    assert.deepEqual(
      findFinishedJobs(before, after).map(({ jobId }) => jobId),
      ["a"],
    );
  });

  it("ignores jobs that were already finished or are new", () => {
    const before = [job({ jobId: "a", status: "failed" })];
    const after = [job({ jobId: "a", status: "failed" }), job({ jobId: "c", status: "completed" })];
    assert.deepEqual(findFinishedJobs(before, after), []);
  });
});

describe("countByStatus", () => {
  it("counts every status, including ones with no jobs", () => {
    const counts = countByStatus([job({ status: "completed" }), job({ jobId: "b", status: "completed" })]);
    assert.deepEqual(counts, { pending: 0, processing: 0, completed: 2, failed: 0 });
  });
});
