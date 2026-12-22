import assert from "node:assert/strict";
import { describe, it } from "node:test";
import sharp from "sharp";
import { processImage } from "../../src/processors/image.processor.js";
import { createPng } from "../fixtures/file.fixtures.js";
import { buildJob } from "../fixtures/job.fixtures.js";

describe("processImage", () => {
  it("creates a thumbnail that fits in 320 px and keeps the format", async () => {
    const output = await processImage(await createPng(1200, 600), buildJob());
    const { width, height, format } = await sharp(output.body).metadata();

    assert.equal(output.fileName, "thumbnail.png");
    assert.equal(output.contentType, "image/png");
    assert.deepEqual({ width, height, format }, { width: 320, height: 160, format: "png" });
  });

  it("does not enlarge a small image", async () => {
    const output = await processImage(await createPng(100, 50), buildJob());
    assert.equal((await sharp(output.body).metadata()).width, 100);
  });

  it("rejects a truncated image", async () => {
    const png = await createPng(400, 400);
    await assert.rejects(processImage(png.subarray(0, 60), buildJob()));
  });
});
