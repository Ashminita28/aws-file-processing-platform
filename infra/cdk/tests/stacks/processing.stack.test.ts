import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { DataStack } from "../../lib/stacks/data.stack.js";
import { ProcessingStack } from "../../lib/stacks/processing.stack.js";
import { getPolicyStatements, toActions, toResourceStrings } from "../utils/iam-template.utils.js";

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
const statements = getPolicyStatements(template);

const EXPLAINED_RESOURCE_WILDCARDS = [{ pattern: /"\/uploads\/\*"/, reason: "objects under the uploads/ prefix" }];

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
});

describe("ProcessingStack permissions", () => {
  it("grants exactly the actions the validator uses", () => {
    const actions = statements.flatMap(toActions).sort();
    assert.deepEqual(actions, [
      "dynamodb:GetItem",
      "dynamodb:UpdateItem",
      "logs:CreateLogStream",
      "logs:PutLogEvents",
      "s3:GetObject",
      "sqs:SendMessage",
    ]);
  });

  it("has no wildcard actions", () => {
    for (const action of statements.flatMap(toActions)) assert.doesNotMatch(action, /\*/, action);
  });

  it("has no wildcard resources except the explained ones", () => {
    for (const resource of statements.flatMap(toResourceStrings)) {
      if (resource === '"*"') assert.fail("A statement applies to every resource");
      if (!resource.includes("*")) continue;
      assert.ok(
        EXPLAINED_RESOURCE_WILDCARDS.some(({ pattern }) => pattern.test(resource)),
        `Unexplained wildcard resource: ${resource}`,
      );
    }
  });

  it("only allows statements, never denies or widens through managed policies", () => {
    for (const statement of statements) assert.equal(statement.Effect, "Allow");
    template.allResourcesProperties("AWS::IAM::Role", { ManagedPolicyArns: Match.absent() });
  });
});
