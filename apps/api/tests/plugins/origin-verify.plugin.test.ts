import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { buildApp } from "../../src/app.js";
import { fakeServices } from "../fixtures/service.fixtures.js";

const SECRET = "a-long-enough-test-secret";
const app = await buildApp({ ...fakeServices, originVerifySecret: SECRET });

describe("origin verification", () => {
  it("rejects /api requests without the header or with a wrong value", async () => {
    for (const headers of [{}, { "x-origin-verify": "wrong" }]) {
      const response = await app.inject({ method: "GET", url: "/api/files", headers });
      assert.equal(response.statusCode, 403);
      assert.equal(response.json().error.code, "ORIGIN_FORBIDDEN");
    }
  });

  it("accepts /api requests with the matching header", async () => {
    const response = await app.inject({ method: "GET", url: "/api/files", headers: { "x-origin-verify": SECRET } });
    assert.equal(response.statusCode, 200);
  });

  it("leaves the health check open for the load balancer", async () => {
    const response = await app.inject({ method: "GET", url: "/health" });
    assert.equal(response.statusCode, 200);
  });
});
