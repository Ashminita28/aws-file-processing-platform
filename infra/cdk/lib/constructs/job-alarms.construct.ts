import { Alarm, ComparisonOperator, TreatMissingData } from "aws-cdk-lib/aws-cloudwatch";
import { Construct } from "constructs";
import {
  ALARM_EVALUATION_PERIODS,
  ALARM_PERIOD,
  ALARM_THRESHOLD,
  DLQ_ALARM_STATISTIC,
  ERRORS_ALARM_STATISTIC,
} from "../constants/monitoring.constants.js";
import type { AlarmTargets } from "../types/monitoring.types.js";

export class JobAlarms extends Construct {
  readonly deadLetterQueue: Alarm;
  readonly validatorErrors: Alarm;

  constructor(scope: Construct, id: string, { deadLetterQueue, validatorFunction }: AlarmTargets) {
    super(scope, id);

    const breachAboveZero = {
      threshold: ALARM_THRESHOLD,
      comparisonOperator: ComparisonOperator.GREATER_THAN_THRESHOLD,
      evaluationPeriods: ALARM_EVALUATION_PERIODS,
      treatMissingData: TreatMissingData.NOT_BREACHING,
    };

    this.deadLetterQueue = new Alarm(this, "DeadLetterQueue", {
      ...breachAboveZero,
      alarmDescription: "A job failed every attempt and its message is in the dead-letter queue",
      metric: deadLetterQueue.metricApproximateNumberOfMessagesVisible({
        period: ALARM_PERIOD,
        statistic: DLQ_ALARM_STATISTIC,
      }),
    });

    this.validatorErrors = new Alarm(this, "ValidatorErrors", {
      ...breachAboveZero,
      alarmDescription: "The upload validator Lambda threw an error",
      metric: validatorFunction.metricErrors({ period: ALARM_PERIOD, statistic: ERRORS_ALARM_STATISTIC }),
    });
  }
}
