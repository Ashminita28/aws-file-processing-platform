import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { processPdf } from "../../src/processors/pdf.processor.js";
import { createPdf } from "../fixtures/file.fixtures.js";
import { buildJob } from "../fixtures/job.fixtures.js";

const pdfJob = buildJob({ fileName: "report.pdf", contentType: "application/pdf", kind: "pdf" });

describe("processPdf", () => {
  it("writes the page count and title as JSON", async () => {
    const output = await processPdf(await createPdf(3, "Quarterly report"), pdfJob);
    const metadata = JSON.parse(new TextDecoder().decode(output.body));

    assert.equal(output.fileName, "metadata.json");
    assert.equal(output.contentType, "application/json");
    assert.equal(metadata.pageCount, 3);
    assert.equal(metadata.title, "Quarterly report");
  });

  it("rejects a file that is not a PDF", async () => {
    await assert.rejects(processPdf(new TextEncoder().encode("not a pdf"), pdfJob));
  });
});
