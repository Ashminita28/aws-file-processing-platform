import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MAX_UPLOAD_BYTES } from "@fpp/shared";
import { buildApp } from "../src/app.js";
import { JOB_ID, REJECTED_JOB_ID, RUNNING_JOB_ID, UNKNOWN_JOB_ID } from "./fixtures/job.fixtures.js";
import { fakeServices } from "./fixtures/service.fixtures.js";

const app = await buildApp(fakeServices);

describe("API", () => {
  it("answers the health check", async () => {
    const response = await app.inject({ method: "GET", url: "/health" });
    assert.equal(response.statusCode, 200);
  });

  it("creates an upload for a supported file", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/api/files",
      payload: { fileName: "photo.png", contentType: "image/png", size: 1234 },
    });
    assert.equal(response.statusCode, 201);
    assert.equal(response.json().job.jobId, JOB_ID);
  });

  it("rejects an unsupported type, an empty file, a file that is too large and a missing name", async () => {
    const payloads = [
      { fileName: "a.gif", contentType: "image/gif", size: 10 },
      { fileName: "a.png", contentType: "image/png", size: 0 },
      { fileName: "a.png", contentType: "image/png", size: MAX_UPLOAD_BYTES + 1 },
      { contentType: "image/png", size: 10 },
    ];
    for (const payload of payloads) {
      const response = await app.inject({ method: "POST", url: "/api/files", payload });
      assert.equal(response.statusCode, 400, JSON.stringify(payload));
      assert.equal(response.json().error.code, "VALIDATION_FAILED");
    }
  });

  it("returns 400 for an id that is not a UUID and 404 for an unknown job", async () => {
    assert.equal((await app.inject({ method: "GET", url: "/api/files/not-a-uuid" })).statusCode, 400);

    const missing = await app.inject({ method: "GET", url: `/api/files/${UNKNOWN_JOB_ID}` });
    assert.equal(missing.statusCode, 404);
    assert.equal(missing.json().error.code, "JOB_NOT_FOUND");
  });

  it("accepts a retry and returns the job with its new attempt", async () => {
    const response = await app.inject({ method: "POST", url: `/api/files/${JOB_ID}/retry` });
    assert.equal(response.statusCode, 202);
    assert.equal(response.json().job.attempt, 2);
  });

  it("returns 409 when the job is not failed or was rejected by validation", async () => {
    const running = await app.inject({ method: "POST", url: `/api/files/${RUNNING_JOB_ID}/retry` });
    assert.equal(running.statusCode, 409);
    assert.equal(running.json().error.code, "INVALID_STATUS");

    const rejected = await app.inject({ method: "POST", url: `/api/files/${REJECTED_JOB_ID}/retry` });
    assert.equal(rejected.statusCode, 409);
    assert.equal(rejected.json().error.code, "NOT_RETRYABLE");
  });
});
