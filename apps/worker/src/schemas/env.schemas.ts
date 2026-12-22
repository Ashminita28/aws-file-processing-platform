import { z } from "zod";
import { awsEnvSchema, logEnvSchema } from "@fpp/shared/server";

export const queueEnvSchema = awsEnvSchema.extend({
  JOB_QUEUE_URL: z.url(),
});

export const workerEnvSchema = queueEnvSchema.extend(logEnvSchema.shape).extend({
  UPLOADS_BUCKET: z.string().min(1),
  OUTPUTS_BUCKET: z.string().min(1),
  JOBS_TABLE: z.string().min(1),
});
