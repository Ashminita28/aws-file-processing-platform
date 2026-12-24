import { LogDriver, type LogDriver as ILogDriver } from "aws-cdk-lib/aws-ecs";
import { LogGroup } from "aws-cdk-lib/aws-logs";
import type { Construct } from "constructs";
import { SERVICE_LOG_REMOVAL_POLICY, SERVICE_LOG_RETENTION } from "../constants/service.constants.js";

export const createServiceLogging = (scope: Construct, streamPrefix: string): { logGroup: LogGroup; logging: ILogDriver } => {
  const logGroup = new LogGroup(scope, "LogGroup", {
    retention: SERVICE_LOG_RETENTION,
    removalPolicy: SERVICE_LOG_REMOVAL_POLICY,
  });
  return { logGroup, logging: LogDriver.awsLogs({ logGroup, streamPrefix }) };
};
