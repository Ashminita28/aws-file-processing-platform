import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mapOutputsToEnv, upsertEnvLines } from "../../lib/utils/env-file.utils.js";

describe("env file", () => {
  it("replaces existing values and appends new ones", () => {
    const result = upsertEnvLines("A=1\nB=2\n", { B: "3", C: "4" });
    assert.equal(result, "A=1\nB=3\nC=4\n");
  });

  it("maps stack outputs to variable names and fails on a missing output", () => {
    assert.deepEqual(mapOutputsToEnv({ Out: "x" }, { Out: "VAR" }, "Stack"), { VAR: "x" });
    assert.throws(() => mapOutputsToEnv({}, { Out: "VAR" }, "Stack"), /has no output Out/);
  });
});
