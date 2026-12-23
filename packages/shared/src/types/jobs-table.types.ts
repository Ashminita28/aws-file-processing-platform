import type { Job } from "./job.types.js";

export interface JobRecord extends Job {
  PK: string;
  GSI1PK: string;
  GSI1SK: string;
  expiresAt: number;
}

export interface StatusUpdateExpression {
  updateExpression: string;
  conditionExpression: string;
  names: Record<string, string>;
  values: Record<string, unknown>;
}
