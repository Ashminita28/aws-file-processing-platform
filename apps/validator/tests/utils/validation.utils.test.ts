import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MAX_UPLOAD_BYTES } from "@fpp/shared";
import { getContentProblem, getSizeProblem } from "../../src/utils/validation.utils.js";
import { PNG_HEADER, TEXT_HEADER } from "../fixtures/file.fixtures.js";
import { buildJob } from "../fixtures/job.fixtures.js";

describe("getSizeProblem", () => {
  it("accepts the declared size", () => {
    assert.equal(getSizeProblem(buildJob(), 2048), undefined);
  });

  it("reports a size that differs from the declared one", () => {
    assert.match(getSizeProblem(buildJob(), 10) ?? "", /2048 bytes were declared/);
  });

  it("reports a file above the limit", () => {
    assert.match(getSizeProblem(buildJob(), MAX_UPLOAD_BYTES + 1) ?? "", /limit/);
  });
});

describe("getContentProblem", () => {
  it("accepts matching content", () => {
    assert.equal(getContentProblem(buildJob(), PNG_HEADER), undefined);
  });

  it("names the expected type when content does not match", () => {
    assert.equal(getContentProblem(buildJob(), TEXT_HEADER), "File content is not a valid image/png file");
  });
});
