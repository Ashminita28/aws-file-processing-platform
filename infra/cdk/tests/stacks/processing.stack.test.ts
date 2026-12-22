import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { DataStack } from "../../lib/stacks/data.stack.js";
import { ProcessingStack } from "../../lib/stacks/processing.stack.js";

const env = { account: "000000000000", region: "us-east-1" };
const app = new App();
const data = new DataStack(app, "TestDataStack", { env });
const template = Template.fromStack(
  new ProcessingStack(app, "TestProcessingStack", {
    env,
    uploadsBucket: data.uploadsBucket,
    jobsTable: data.jobsTable,
    jobQueue: data.jobQueue,
  }),
);

const statementsWith = (action: string) =>
  Object.values(template.findResources("AWS::IAM::Policy"))
    .flatMap((policy) => policy.Properties.PolicyDocument.Statement)
    .filter((statement) => [statement.Action].flat().includes(action));

describe("ProcessingStack", () => {
  it("runs the validator on Node.js 22 with an explicit timeout", () => {
    template.hasResourceProperties("AWS::Lambda::Function", {
      Runtime: "nodejs22.x",
      Timeout: 10,
      MemorySize: 256,
      LoggingConfig: { LogGroup: Match.anyValue() },
      Environment: { Variables: Match.objectLike({ JOBS_TABLE: Match.anyValue(), JOB_QUEUE_URL: Match.anyValue() }) },
    });
  });

  it("keeps validator logs for a week and deletes them on destroy", () => {
    template.hasResource("AWS::Logs::LogGroup", {
      Properties: { RetentionInDays: 7 },
      DeletionPolicy: "Delete",
    });
  });

  it("triggers only on objects created under uploads/ in the uploads bucket", () => {
    template.hasResourceProperties("AWS::Events::Rule", {
      EventPattern: {
        source: ["aws.s3"],
        "detail-type": ["Object Created"],
        detail: { bucket: { name: [Match.anyValue()] }, object: { key: [{ prefix: "uploads/" }] } },
      },
      Targets: [Match.objectLike({ RetryPolicy: { MaximumRetryAttempts: 2, MaximumEventAgeInSeconds: 3600 } })],
    });
  });

  it("grants only the DynamoDB actions the validator uses", () => {
    const [statement] = statementsWith("dynamodb:GetItem");
    assert.deepEqual([statement.Action].flat().sort(), ["dynamodb:GetItem", "dynamodb:UpdateItem"]);
  });

  it("limits S3 reads to the uploads prefix", () => {
    const [statement] = statementsWith("s3:GetObject*");
    const resources = JSON.stringify(statement.Resource);
    assert.match(resources, /\/uploads\/\*/);
    assert.doesNotMatch(resources, /s3:PutObject/);
  });

  it("lets the validator send to the job queue but not read from it", () => {
    assert.equal(statementsWith("sqs:SendMessage").length, 1);
    assert.equal(statementsWith("sqs:ReceiveMessage").length, 0);
  });
});
