import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { secretsMatch } from "../../src/utils/secret.utils.js";

describe("secretsMatch", () => {
  it("matches only the exact value", () => {
    assert.equal(secretsMatch("abc", "abc"), true);
    assert.equal(secretsMatch("abcd", "abc"), false);
    assert.equal(secretsMatch(undefined, "abc"), false);
  });
});
