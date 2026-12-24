import { CfnOutput, Stack } from "aws-cdk-lib";
import type { Construct } from "constructs";
import { JOB_TRACE_QUERY_NAME } from "../constants/monitoring.constants.js";
import { OUTPUT_NAMES } from "../constants/stack.constants.js";
import { JobAlarms } from "../constructs/job-alarms.construct.js";
import { JobTraceQuery } from "../constructs/job-trace-query.construct.js";
import type { MonitoringStackProps } from "../types/monitoring.types.js";

export class MonitoringStack extends Stack {
  constructor(scope: Construct, id: string, props: MonitoringStackProps) {
    const { deadLetterQueue, validatorFunction, logGroups, saveTraceQuery, ...stackProps } = props;
    super(scope, id, stackProps);

    const alarms = new JobAlarms(this, "Alarms", { deadLetterQueue, validatorFunction });
    if (saveTraceQuery) new JobTraceQuery(this, "JobTrace", { logGroups });

    new CfnOutput(this, OUTPUT_NAMES.dlqAlarm, { value: alarms.deadLetterQueue.alarmName });
    new CfnOutput(this, OUTPUT_NAMES.validatorErrorsAlarm, { value: alarms.validatorErrors.alarmName });
    if (saveTraceQuery) new CfnOutput(this, OUTPUT_NAMES.jobTraceQuery, { value: JOB_TRACE_QUERY_NAME });
  }
}
