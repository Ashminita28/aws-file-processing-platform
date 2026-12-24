import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createLocalId } from "../../src/utils/id.utils.js";

describe("createLocalId", () => {
  it("returns a different id on every call", () => {
    const ids = new Set(Array.from({ length: 50 }, createLocalId));
    assert.equal(ids.size, 50);
  });
});
