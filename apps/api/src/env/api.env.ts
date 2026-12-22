import { parseEnv } from "@fpp/shared/server";
import type { ApiEnv } from "../types/env.types.js";
import { apiEnvSchema } from "../schemas/env.schemas.js";

export const loadEnv = (): ApiEnv => parseEnv(apiEnvSchema);
