import type { StackProps } from "aws-cdk-lib";
import type { IFunction } from "aws-cdk-lib/aws-lambda";
import type { ILogGroup } from "aws-cdk-lib/aws-logs";
import type { IQueue } from "aws-cdk-lib/aws-sqs";

export interface AlarmTargets {
  deadLetterQueue: IQueue;
  validatorFunction: IFunction;
}

export interface JobTraceProps {
  logGroups: ILogGroup[];
}

export interface MonitoringOptions {
  saveTraceQuery: boolean;
}

export type MonitoringStackProps = StackProps & AlarmTargets & JobTraceProps & MonitoringOptions;
