import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatBytes, formatDateTime, formatRelative } from "../../src/utils/format.utils.js";

describe("formatBytes", () => {
  it("uses the largest unit that keeps the number above 1", () => {
    assert.equal(formatBytes(512), "512 B");
    assert.equal(formatBytes(44020), "43.0 KB");
    assert.equal(formatBytes(10 * 1024 * 1024), "10.0 MB");
  });
});

describe("formatDateTime", () => {
  it("shows the date and the time to the second", () => {
    const text = formatDateTime("2026-12-24T13:05:09.000Z", "en-GB");
    assert.match(text, /Dec/);
    assert.match(text, /2026/);
    assert.match(text, /\d{2}:\d{2}:\d{2}/);
  });
});

describe("formatRelative", () => {
  const now = Date.parse("2026-12-24T13:00:00.000Z");
  const ago = (seconds: number) => new Date(now - seconds * 1000).toISOString();

  it("picks the unit from the age", () => {
    assert.equal(formatRelative(ago(30), now, "en-US"), "30 seconds ago");
    assert.equal(formatRelative(ago(120), now, "en-US"), "2 minutes ago");
    assert.equal(formatRelative(ago(3 * 3600), now, "en-US"), "3 hours ago");
    assert.equal(formatRelative(ago(2 * 86400), now, "en-US"), "2 days ago");
  });

  it("reads a time slightly in the future as now", () => {
    assert.equal(formatRelative(ago(-3), now, "en-US"), "now");
  });
});
