import type { Job } from "@fpp/shared";

export const JOB_ID = "6f1c2a8e-4b7d-4c1e-9a3f-2d5e8b7c1a90";

export const buildJob = (overrides: Partial<Job> = {}): Job => ({
  jobId: JOB_ID,
  status: "pending",
  fileName: "photo.png",
  contentType: "image/png",
  size: 1024,
  kind: "image",
  attempt: 1,
  uploadKey: `uploads/${JOB_ID}/source.png`,
  createdAt: "2026-12-22T10:00:00.000Z",
  updatedAt: "2026-12-22T10:00:00.000Z",
  ...overrides,
});
