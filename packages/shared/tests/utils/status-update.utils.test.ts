import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildStatusUpdate } from "../../src/utils/status-update.utils.js";

const NOW = "2026-12-22T00:00:00.000Z";

describe("buildStatusUpdate", () => {
  it("only allows completed after processing", () => {
    const update = buildStatusUpdate("completed", { outputKey: "outputs/x/thumbnail.webp" }, NOW);
    assert.equal(update.conditionExpression, "attribute_exists(#pk) AND #status IN (:from0)");
    assert.equal(update.values[":from0"], "processing");
    assert.match(update.updateExpression, /#outputKey = :outputKey/);
    assert.match(update.updateExpression, /REMOVE #errorReason, #failureStage/);
  });

  it("keeps the error reason when failing", () => {
    const update = buildStatusUpdate("failed", { errorReason: "broken file" }, NOW);
    assert.doesNotMatch(update.updateExpression, /REMOVE/);
    assert.equal(update.values[":errorReason"], "broken file");
  });

  it("stores the failure stage with the reason", () => {
    const update = buildStatusUpdate("failed", { errorReason: "bad", failureStage: "validation" }, NOW);
    assert.equal(update.values[":failureStage"], "validation");
  });
});
