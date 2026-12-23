import { z } from "zod";
import { awsEnvSchema, logEnvSchema } from "@fpp/shared/server";

export const validatorEnvSchema = awsEnvSchema.extend(logEnvSchema.shape).extend({
  JOBS_TABLE: z.string().min(1),
  JOB_QUEUE_URL: z.url(),
});
