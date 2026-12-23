import { ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";
import { GetCommand, PutCommand, QueryCommand, UpdateCommand, type DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { FAILURE_STAGE, JOB_STATUS } from "../constants/job.constants.js";
import { JOBS_TABLE, RECENT_JOBS_PARTITION } from "../constants/jobs-table.constants.js";
import { JobNotFoundError, JobNotRetryableError, JobStatusConflictError } from "../errors/job.errors.js";
import type { Job } from "../types/job.types.js";
import type { JobRecord, StatusUpdateExpression } from "../types/jobs-table.types.js";
import type { JobRepository } from "../types/job-repository.types.js";
import { decodeCursor, encodeCursor } from "../utils/cursor.utils.js";
import { toJob, toNewJobRecord } from "../utils/job-record.utils.js";
import { toJobPartitionKey } from "../utils/key.utils.js";
import { buildRetryUpdate } from "../utils/retry-update.utils.js";
import { buildStatusUpdate } from "../utils/status-update.utils.js";
import { nowIso } from "../utils/time.utils.js";

const { partitionKey, recentJobsIndex } = JOBS_TABLE;

export const createJobRepository = (client: DynamoDBDocumentClient, tableName: string): JobRepository => {
  const get = async (jobId: string): Promise<Job | undefined> => {
    const { Item } = await client.send(
      new GetCommand({ TableName: tableName, Key: { [partitionKey]: toJobPartitionKey(jobId) }, ConsistentRead: true }),
    );
    return Item ? toJob(Item as JobRecord) : undefined;
  };

  const applyUpdate = async (jobId: string, update: StatusUpdateExpression): Promise<Job | undefined> => {
    try {
      const { Attributes } = await client.send(
        new UpdateCommand({
          TableName: tableName,
          Key: { [partitionKey]: toJobPartitionKey(jobId) },
          UpdateExpression: update.updateExpression,
          ConditionExpression: update.conditionExpression,
          ExpressionAttributeNames: update.names,
          ExpressionAttributeValues: update.values,
          ReturnValues: "ALL_NEW",
        }),
      );
      return toJob(Attributes as JobRecord);
    } catch (error) {
      if (error instanceof ConditionalCheckFailedException) return undefined;
      throw error;
    }
  };

  return {
    get,

    async create(newJob) {
      const record = toNewJobRecord(newJob, nowIso());
      await client.send(
        new PutCommand({
          TableName: tableName,
          Item: record,
          ConditionExpression: "attribute_not_exists(#pk)",
          ExpressionAttributeNames: { "#pk": partitionKey },
        }),
      );
      return toJob(record);
    },

    async listRecent({ limit, cursor }) {
      const { Items = [], LastEvaluatedKey } = await client.send(
        new QueryCommand({
          TableName: tableName,
          IndexName: recentJobsIndex.name,
          KeyConditionExpression: "#gsiPk = :partition",
          ExpressionAttributeNames: { "#gsiPk": recentJobsIndex.partitionKey },
          ExpressionAttributeValues: { ":partition": RECENT_JOBS_PARTITION },
          ScanIndexForward: false,
          Limit: limit,
          ExclusiveStartKey: cursor ? decodeCursor(cursor) : undefined,
        }),
      );
      return {
        jobs: (Items as JobRecord[]).map(toJob),
        ...(LastEvaluatedKey && { nextCursor: encodeCursor(LastEvaluatedKey) }),
      };
    },

    async updateStatus(jobId, to, changes = {}) {
      const updated = await applyUpdate(jobId, buildStatusUpdate(to, changes, nowIso()));
      if (updated) return updated;
      const current = await get(jobId);
      if (!current) throw new JobNotFoundError(jobId);
      throw new JobStatusConflictError(jobId, current.status, to);
    },

    async startRetry(jobId) {
      const updated = await applyUpdate(jobId, buildRetryUpdate(nowIso()));
      if (updated) return updated;
      const current = await get(jobId);
      if (!current) throw new JobNotFoundError(jobId);
      if (current.status !== JOB_STATUS.failed) throw new JobStatusConflictError(jobId, current.status, JOB_STATUS.pending);
      if (current.failureStage === FAILURE_STAGE.validation) {
        throw new JobNotRetryableError(jobId, "the file was rejected by validation");
      }
      throw new JobStatusConflictError(jobId, current.status, JOB_STATUS.pending);
    },
  };
};
