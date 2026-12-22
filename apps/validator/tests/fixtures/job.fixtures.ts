import type { Job } from "@fpp/shared";

export const JOB_ID = "0b6e4c1d-2f3a-4e5b-8c7d-9a1b2c3d4e5f";

export const UPLOAD_KEY = `uploads/${JOB_ID}/source.png`;

export const buildJob = (overrides: Partial<Job> = {}): Job => ({
  jobId: JOB_ID,
  status: "pending",
  fileName: "photo.png",
  contentType: "image/png",
  size: 2048,
  kind: "image",
  attempt: 1,
  uploadKey: UPLOAD_KEY,
  createdAt: "2026-12-22T10:00:00.000Z",
  updatedAt: "2026-12-22T10:00:00.000Z",
  ...overrides,
});
