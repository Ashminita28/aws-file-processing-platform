import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseJobIdFromUploadKey, toJobPartitionKey, toUploadKey } from "../../src/utils/key.utils.js";
import { JOB_ID } from "../fixtures/job.fixtures.js";

describe("keys", () => {
  it("builds the table key", () => assert.equal(toJobPartitionKey(JOB_ID), `FILE#${JOB_ID}`));

  it("round-trips the jobId through an upload key", () => {
    const key = toUploadKey(JOB_ID, "png");
    assert.equal(key, `uploads/${JOB_ID}/source.png`);
    assert.equal(parseJobIdFromUploadKey(key), JOB_ID);
  });

  it("rejects keys of another shape", () => {
    const keys = ["other/x/source.png", `uploads/${JOB_ID}/photo.png`, `uploads/${JOB_ID}/a/source.png`, "uploads/source.png"];
    for (const key of keys) {
      assert.equal(parseJobIdFromUploadKey(key), undefined, key);
    }
  });
});
