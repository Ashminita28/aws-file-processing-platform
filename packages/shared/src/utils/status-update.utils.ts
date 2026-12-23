import { JOB_STATUS } from "../constants/job.constants.js";
import { FAILURE_FIELDS, JOBS_TABLE } from "../constants/jobs-table.constants.js";
import type { JobStatus, JobStatusChanges } from "../types/job.types.js";
import type { StatusUpdateExpression } from "../types/jobs-table.types.js";
import { getAllowedPreviousStatuses } from "./job-status.utils.js";

export const buildStatusUpdate = (to: JobStatus, changes: JobStatusChanges, now: string): StatusUpdateExpression => {
  const previous = getAllowedPreviousStatuses(to);
  const names: Record<string, string> = { "#pk": JOBS_TABLE.partitionKey, "#status": "status", "#updatedAt": "updatedAt" };
  const values: Record<string, unknown> = { ":to": to, ":now": now };
  const sets = ["#status = :to", "#updatedAt = :now"];
  const removes: string[] = [];

  previous.forEach((status, index) => {
    values[`:from${index}`] = status;
  });

  for (const [field, value] of Object.entries(changes)) {
    if (value === undefined) continue;
    names[`#${field}`] = field;
    values[`:${field}`] = value;
    sets.push(`#${field} = :${field}`);
  }

  if (to !== JOB_STATUS.failed) {
    for (const field of FAILURE_FIELDS) {
      if (changes[field] !== undefined) continue;
      names[`#${field}`] = field;
      removes.push(`#${field}`);
    }
  }

  const fromValues = previous.map((_, index) => `:from${index}`).join(", ");
  return {
    updateExpression: `SET ${sets.join(", ")}${removes.length ? ` REMOVE ${removes.join(", ")}` : ""}`,
    conditionExpression: `attribute_exists(#pk) AND #status IN (${fromValues})`,
    names,
    values,
  };
};
