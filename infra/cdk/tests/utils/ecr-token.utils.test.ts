import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { toImageReference, toRegistryCredentials, toRegistryHost } from "../../lib/utils/ecr-token.utils.js";

describe("ECR token", () => {
  it("splits the decoded token into user name and password", () => {
    const token = Buffer.from("AWS:pa:ss").toString("base64");
    assert.deepEqual(toRegistryCredentials(token), { username: "AWS", password: "pa:ss" });
  });

  it("rejects a token without a user name", () => {
    assert.throws(() => toRegistryCredentials(Buffer.from("nopassword").toString("base64")), /without a user name/);
  });

  it("reads the registry host from AWS and Floci path-style repository URIs", () => {
    assert.equal(
      toRegistryHost("000000000000.dkr.ecr.us-east-1.amazonaws.com/fpp/api"),
      "000000000000.dkr.ecr.us-east-1.amazonaws.com",
    );
    assert.equal(toRegistryHost("localhost:4566/000000000000/us-east-1/fpp/api"), "localhost:4566");
  });

  it("tags the repository URI", () => {
    assert.equal(toImageReference("host/fpp/api", "abc123"), "host/fpp/api:abc123");
  });
});
