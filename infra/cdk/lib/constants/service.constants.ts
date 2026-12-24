import { Duration, RemovalPolicy } from "aws-cdk-lib";
import { RetentionDays } from "aws-cdk-lib/aws-logs";


export const TASK_CPU = 256;

export const TASK_MEMORY_MB = 512;

export const DESIRED_TASK_COUNT = 1;

export const MIN_HEALTHY_PERCENT = 100;

export const SERVICE_LOG_RETENTION = RetentionDays.ONE_WEEK;

export const SERVICE_LOG_REMOVAL_POLICY = RemovalPolicy.DESTROY;

export const SERVICE_LOG_LEVEL = "info";

export const CONTAINER_NAMES = {
  api: "api",
  worker: "worker",
} as const;

export const API_HEALTH_CHECK = {
  path: "/health",
  interval: Duration.seconds(15),
  healthyThresholdCount: 2,
  unhealthyThresholdCount: 3,
} as const;

export const API_DEREGISTRATION_DELAY = Duration.seconds(15);

export const ORIGIN_SECRET_LENGTH = 48;

export const ORIGIN_SECRET_ENV_VAR = "ORIGIN_VERIFY_SECRET";
