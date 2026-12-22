
export const JOBS_TABLE = {
  partitionKey: "PK",
  ttlAttribute: "expiresAt",
  recentJobsIndex: {
    name: "GSI1",
    partitionKey: "GSI1PK",
    sortKey: "GSI1SK",
  },
} as const;


export const JOB_KEY_PREFIX = "FILE#";


export const RECENT_JOBS_PARTITION = "FILES";
