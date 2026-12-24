import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { toJobTraceQuery } from "../../lib/constants/monitoring.constants.js";
import { DataStack } from "../../lib/stacks/data.stack.js";
import { MonitoringStack } from "../../lib/stacks/monitoring.stack.js";
import { ProcessingStack } from "../../lib/stacks/processing.stack.js";

const env = { account: "000000000000", region: "us-east-1" };
const app = new App({ context: { "aws:cdk:bundling-stacks": [] } });
const data = new DataStack(app, "Data", { env });
const processing = new ProcessingStack(app, "Processing", {
  env,
  uploadsBucket: data.uploadsBucket,
  jobsTable: data.jobsTable,
  jobQueue: data.jobQueue,
});
const template = Template.fromStack(
  new MonitoringStack(app, "Monitoring", {
    env,
    deadLetterQueue: data.jobDeadLetterQueue,
    validatorFunction: processing.validatorFunction,
    logGroups: [processing.validatorLogGroup],
    saveTraceQuery: true,
  }),
);

const aboveZero = {
  Threshold: 0,
  ComparisonOperator: "GreaterThanThreshold",
  EvaluationPeriods: 1,
  Period: 60,
  TreatMissingData: "notBreaching",
};

describe("MonitoringStack", () => {
  it("alarms when any message reaches the dead-letter queue", () => {
    template.hasResourceProperties("AWS::CloudWatch::Alarm", {
      ...aboveZero,
      Namespace: "AWS/SQS",
      MetricName: "ApproximateNumberOfMessagesVisible",
      Statistic: "Maximum",
      Dimensions: [{ Name: "QueueName", Value: Match.anyValue() }],
    });
  });

  it("alarms when the validator Lambda throws", () => {
    template.hasResourceProperties("AWS::CloudWatch::Alarm", {
      ...aboveZero,
      Namespace: "AWS/Lambda",
      MetricName: "Errors",
      Statistic: "Sum",
    });
    template.resourceCountIs("AWS::CloudWatch::Alarm", 2);
  });

  it("saves the job trace query, filtered by jobId and sorted by time", () => {
    const [query] = Object.values(template.findResources("AWS::Logs::QueryDefinition"));
    assert.ok(query);
    assert.equal(query.Properties.Name, "fpp/job-trace");
    assert.equal(
      query.Properties.QueryString,
      'fields @timestamp, @log, service, msg\n| filter jobId = "<your-job-id>"\n| sort @timestamp asc',
    );
    assert.equal(query.Properties.LogGroupNames.length, 1);
  });

  it("builds the same query for npm run trace", () => {
    const [query] = Object.values(template.findResources("AWS::Logs::QueryDefinition"));
    assert.equal(toJobTraceQuery("<your-job-id>"), query?.Properties.QueryString);
  });
});
