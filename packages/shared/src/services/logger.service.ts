import { pino } from "pino";
import type { LevelWithSilent, Logger } from "../types/logger.types.js";

export const createLogger = (service: string, level: LevelWithSilent = "info"): Logger =>
  pino({
    level,
    base: { service },
    timestamp: pino.stdTimeFunctions.isoTime,
    formatters: { level: (label) => ({ level: label }) },
  });

export const withJobId = (logger: Logger, jobId: string): Logger => logger.child({ jobId });
