import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { matchesSignature } from "../../src/utils/file-signature.utils.js";
import { JPEG_HEADER, PDF_HEADER, PNG_HEADER, TEXT_HEADER } from "../fixtures/file.fixtures.js";

describe("matchesSignature", () => {
  it("recognises PNG, JPEG and PDF headers", () => {
    assert.ok(matchesSignature(PNG_HEADER, "image/png"));
    assert.ok(matchesSignature(JPEG_HEADER, "image/jpeg"));
    assert.ok(matchesSignature(PDF_HEADER, "application/pdf"));
  });

  it("rejects a header from another type", () => {
    assert.equal(matchesSignature(PDF_HEADER, "image/png"), false);
    assert.equal(matchesSignature(PNG_HEADER, "image/jpeg"), false);
  });

  it("rejects text and files shorter than the signature", () => {
    assert.equal(matchesSignature(TEXT_HEADER, "image/png"), false);
    assert.equal(matchesSignature(PNG_HEADER.subarray(0, 4), "image/png"), false);
  });
});
