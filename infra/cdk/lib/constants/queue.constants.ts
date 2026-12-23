import { Duration } from "aws-cdk-lib";
import { DLQ_RETENTION_DAYS, JOB_VISIBILITY_TIMEOUT_SECONDS } from "@fpp/shared";

export const JOB_VISIBILITY_TIMEOUT = Duration.seconds(JOB_VISIBILITY_TIMEOUT_SECONDS);

export const JOB_RETENTION = Duration.days(4);

export const DLQ_RETENTION = Duration.days(DLQ_RETENTION_DAYS);
