import { FAILURE_STAGE, JOB_STATUS } from "../constants/job.constants.js";
import { JOBS_TABLE, RETRY_CLEARED_FIELDS } from "../constants/jobs-table.constants.js";
import type { StatusUpdateExpression } from "../types/jobs-table.types.js";

export const buildRetryUpdate = (now: string): StatusUpdateExpression => {
  const names: Record<string, string> = {
    "#pk": JOBS_TABLE.partitionKey,
    "#status": "status",
    "#attempt": "attempt",
    "#updatedAt": "updatedAt",
  };
  for (const field of RETRY_CLEARED_FIELDS) names[`#${field}`] = field;

  return {
    updateExpression: `SET #status = :pending, #attempt = #attempt + :one, #updatedAt = :now REMOVE ${RETRY_CLEARED_FIELDS.map((field) => `#${field}`).join(", ")}`,
    conditionExpression:
      "attribute_exists(#pk) AND #status = :failed AND (attribute_not_exists(#failureStage) OR #failureStage <> :validation)",
    names,
    values: {
      ":pending": JOB_STATUS.pending,
      ":failed": JOB_STATUS.failed,
      ":validation": FAILURE_STAGE.validation,
      ":one": 1,
      ":now": now,
    },
  };
};
