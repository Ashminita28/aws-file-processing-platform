import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatBytes } from "../../src/utils/format.utils.js";

describe("formatBytes", () => {
  it("uses the largest unit that keeps the number above 1", () => {
    assert.equal(formatBytes(512), "512 B");
    assert.equal(formatBytes(44020), "43.0 KB");
    assert.equal(formatBytes(10 * 1024 * 1024), "10.0 MB");
  });
});
