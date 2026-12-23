import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildRetryUpdate } from "../../src/utils/retry-update.utils.js";

const NOW = "2026-12-23T00:00:00.000Z";

describe("buildRetryUpdate", () => {
  const update = buildRetryUpdate(NOW);

  it("moves the job back to pending and counts the attempt", () => {
    assert.match(update.updateExpression, /#status = :pending/);
    assert.match(update.updateExpression, /#attempt = #attempt \+ :one/);
    assert.equal(update.values[":one"], 1);
  });

  it("clears the previous failure and output", () => {
    assert.match(update.updateExpression, /REMOVE #errorReason, #failureStage, #outputKey$/);
  });

  it("only applies to failed jobs that were not rejected by validation", () => {
    assert.match(update.conditionExpression, /#status = :failed/);
    assert.match(update.conditionExpression, /#failureStage <> :validation/);
    assert.equal(update.values[":validation"], "validation");
  });
});
