import { parseEnv } from "@fpp/shared/server";
import type { WorkerEnv } from "../types/env.types.js";
import { workerEnvSchema } from "../schemas/env.schemas.js";

export const loadEnv = (): WorkerEnv => parseEnv(workerEnvSchema);
