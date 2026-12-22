import type { Job } from "@fpp/shared";

export const JOB_ID = "3f2b8c1e-0c5d-4f7a-9a51-2b6f4d8e9c10";

export const UNKNOWN_JOB_ID = "00000000-0000-4000-8000-000000000000";

export const PENDING_JOB: Job = {
  jobId: JOB_ID,
  status: "pending",
  fileName: "photo.png",
  contentType: "image/png",
  size: 1234,
  kind: "image",
  attempt: 1,
  uploadKey: `uploads/${JOB_ID}/source.png`,
  createdAt: "2026-12-22T00:00:00.000Z",
  updatedAt: "2026-12-22T00:00:00.000Z",
};
