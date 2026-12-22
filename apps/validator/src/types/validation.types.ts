import type { VALIDATION_OUTCOME } from "../constants/validator.constants.js";

export type ValidationOutcome = (typeof VALIDATION_OUTCOME)[keyof typeof VALIDATION_OUTCOME];
