import type { z } from "zod";
import type { validatorEnvSchema } from "../schemas/env.schemas.js";

export type ValidatorEnv = z.output<typeof validatorEnvSchema>;
