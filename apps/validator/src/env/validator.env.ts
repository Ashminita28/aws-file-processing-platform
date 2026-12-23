import { parseEnv } from "@fpp/shared/server";
import type { ValidatorEnv } from "../types/env.types.js";
import { validatorEnvSchema } from "../schemas/env.schemas.js";

export const loadEnv = (): ValidatorEnv => parseEnv(validatorEnvSchema);
