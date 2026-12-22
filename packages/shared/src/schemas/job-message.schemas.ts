import { z } from "zod";
import type { JobMessage } from "../types/job-message.types.js";

export const jobMessageSchema = z.object({
  jobId: z.uuid(),
  attempt: z.number().int().positive(),
}) satisfies z.ZodType<JobMessage>;
