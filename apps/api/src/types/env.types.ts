import type { z } from "zod";
import type { apiEnvSchema } from "../schemas/env.schemas.js";

export type ApiEnv = z.output<typeof apiEnvSchema>;
