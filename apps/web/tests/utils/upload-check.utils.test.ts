import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MAX_UPLOAD_BYTES } from "@fpp/shared";
import { findUploadProblem } from "../../src/utils/upload-check.utils.js";

describe("findUploadProblem", () => {
  it("accepts a supported file within the size limit", () => {
    assert.equal(findUploadProblem({ type: "image/png", size: 1024 }), undefined);
  });

  it("rejects unsupported, empty and oversized files", () => {
    assert.match(findUploadProblem({ type: "text/plain", size: 10 }) ?? "", /PNG, JPG or PDF/);
    assert.match(findUploadProblem({ type: "application/pdf", size: 0 }) ?? "", /empty/);
    assert.match(findUploadProblem({ type: "image/jpeg", size: MAX_UPLOAD_BYTES + 1 }) ?? "", /10 MB/);
  });
});
