import type { z } from "zod";
import type { workerEnvSchema } from "../schemas/env.schemas.js";

export type WorkerEnv = z.output<typeof workerEnvSchema>;
