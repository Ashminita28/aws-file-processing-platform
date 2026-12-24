import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";
import { findStaleKeys, toWebFile } from "../../lib/utils/web-files.utils.js";

const root = join("build", "dist");

describe("web files", () => {
  it("keys files by their path, with content type and caching", () => {
    assert.deepEqual(toWebFile(root, join(root, "index.html")), {
      key: "index.html",
      path: join(root, "index.html"),
      contentType: "text/html; charset=utf-8",
      cacheControl: "no-cache",
    });
    const asset = toWebFile(root, join(root, "assets", "index-abc.js"));
    assert.equal(asset.key, "assets/index-abc.js");
    assert.equal(asset.contentType, "text/javascript; charset=utf-8");
    assert.equal(asset.cacheControl, "public, max-age=31536000, immutable");
  });

  it("finds objects that the new build no longer contains", () => {
    const files = [toWebFile(root, join(root, "index.html"))];
    assert.deepEqual(findStaleKeys(["index.html", "assets/old.js"], files), ["assets/old.js"]);
  });
});
