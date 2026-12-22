import { MS_PER_SECOND, SECONDS_PER_DAY } from "../constants/time.constants.js";

export const nowIso = (): string => new Date().toISOString();

export const epochSecondsAfterDays = (days: number, fromMs: number = Date.now()): number =>
  Math.floor(fromMs / MS_PER_SECOND) + days * SECONDS_PER_DAY;

export const isoAfterSeconds = (seconds: number, fromMs: number = Date.now()): string =>
  new Date(fromMs + seconds * MS_PER_SECOND).toISOString();
