import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { JobStatus } from "../../src/types/job.types.js";
import { canTransition, getAllowedPreviousStatuses, isFinalStatus } from "../../src/utils/job-status.utils.js";

const allowed: Array<[JobStatus, JobStatus]> = [
  ["pending", "processing"],
  ["pending", "failed"],
  ["processing", "processing"],
  ["processing", "completed"],
  ["processing", "failed"],
  ["failed", "pending"],
];

const forbidden: Array<[JobStatus, JobStatus]> = [
  ["pending", "pending"],
  ["pending", "completed"],
  ["processing", "pending"],
  ["completed", "pending"],
  ["completed", "processing"],
  ["completed", "failed"],
  ["completed", "completed"],
  ["failed", "processing"],
  ["failed", "completed"],
  ["failed", "failed"],
];

describe("canTransition", () => {
  for (const [from, to] of allowed) {
    it(`allows ${from} -> ${to}`, () => assert.equal(canTransition(from, to), true));
  }
  for (const [from, to] of forbidden) {
    it(`refuses ${from} -> ${to}`, () => assert.equal(canTransition(from, to), false));
  }
});

describe("getAllowedPreviousStatuses", () => {
  it("lists every status a job may come from", () => {
    assert.deepEqual(getAllowedPreviousStatuses("processing"), ["pending", "processing"]);
    assert.deepEqual(getAllowedPreviousStatuses("completed"), ["processing"]);
    assert.deepEqual(getAllowedPreviousStatuses("failed"), ["pending", "processing"]);
    assert.deepEqual(getAllowedPreviousStatuses("pending"), ["failed"]);
  });
});

describe("isFinalStatus", () => {
  it("treats completed and failed as final", () => {
    assert.equal(isFinalStatus("completed"), true);
    assert.equal(isFinalStatus("failed"), true);
    assert.equal(isFinalStatus("pending"), false);
    assert.equal(isFinalStatus("processing"), false);
  });
});
