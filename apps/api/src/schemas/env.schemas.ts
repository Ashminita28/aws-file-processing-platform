import { z } from "zod";
import { awsEnvSchema, logEnvSchema } from "@fpp/shared/server";
import { DEFAULT_API_HOST, DEFAULT_API_PORT } from "../constants/env.constants.js";

export const apiEnvSchema = awsEnvSchema.extend(logEnvSchema.shape).extend({
  API_PORT: z.coerce.number().int().positive().default(DEFAULT_API_PORT),
  API_HOST: z.string().default(DEFAULT_API_HOST),
  UPLOADS_BUCKET: z.string().min(1),
  OUTPUTS_BUCKET: z.string().min(1),
  JOBS_TABLE: z.string().min(1),
  JOB_QUEUE_URL: z.url(),
  S3_PRESIGN_ENDPOINT: z.url().optional(),
  // Set behind CloudFront: /api requests without the matching header are rejected
  ORIGIN_VERIFY_SECRET: z.string().min(16).optional(),
});
