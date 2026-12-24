import { Duration } from "aws-cdk-lib";
import { Stats } from "aws-cdk-lib/aws-cloudwatch";

export const ALARM_PERIOD = Duration.minutes(1);

export const ALARM_THRESHOLD = 0;

export const ALARM_EVALUATION_PERIODS = 1;

export const DLQ_ALARM_STATISTIC = Stats.MAXIMUM;

export const ERRORS_ALARM_STATISTIC = Stats.SUM;

export const JOB_TRACE_QUERY_NAME = "fpp/job-trace";

export const JOB_ID_PLACEHOLDER = "<your-job-id>";


export const JOB_TRACE_FIELDS = ["@timestamp", "@log", "service", "msg"];

export const JOB_TRACE_SORT = "@timestamp asc";


export const toJobTraceQuery = (jobId: string): string =>
  `fields ${JOB_TRACE_FIELDS.join(", ")}\n| filter jobId = "${jobId}"\n| sort ${JOB_TRACE_SORT}`;

export const TRACE_LOOKBACK_SECONDS = 24 * 60 * 60;

export const TRACE_POLL_INTERVAL_MS = 1000;

export const TRACE_MAX_POLLS = 30;
