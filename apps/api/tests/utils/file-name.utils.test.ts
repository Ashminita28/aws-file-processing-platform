import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { toAttachmentDisposition, toOutputFileName } from "../../src/utils/file-name.utils.js";

describe("file names", () => {
  it("names the output after the original file", () => {
    assert.equal(toOutputFileName("cat photo.png", "outputs/x/thumbnail.webp"), "cat photo.webp");
    assert.equal(toOutputFileName("report.pdf", "outputs/x/metadata.json"), "report.json");
  });

  it("removes characters that would break the header", () => {
    assert.equal(toAttachmentDisposition('a"b\r\n.png'), 'attachment; filename="a_b__.png"');
  });
});
