import { describe, it } from "node:test";
import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { DataStack } from "../../lib/stacks/data.stack.js";

const template = Template.fromStack(
  new DataStack(new App(), "TestDataStack", { env: { account: "000000000000", region: "us-east-1" } }),
);

describe("DataStack", () => {
  it("blocks public access on both buckets", () => {
    template.resourcePropertiesCountIs(
      "AWS::S3::Bucket",
      {
        PublicAccessBlockConfiguration: {
          BlockPublicAcls: true,
          BlockPublicPolicy: true,
          IgnorePublicAcls: true,
          RestrictPublicBuckets: true,
        },
      },
      2,
    );
  });

  it("removes every bucket and the table on destroy", () => {
    template.allResources("AWS::S3::Bucket", { DeletionPolicy: "Delete" });
    template.allResources("AWS::DynamoDB::Table", { DeletionPolicy: "Delete" });
  });

  it("creates the jobs table with on-demand billing, the recent-jobs index and TTL", () => {
    template.hasResourceProperties("AWS::DynamoDB::Table", {
      BillingMode: "PAY_PER_REQUEST",
      KeySchema: [{ AttributeName: "PK", KeyType: "HASH" }],
      GlobalSecondaryIndexes: [Match.objectLike({ IndexName: "GSI1" })],
      TimeToLiveSpecification: { AttributeName: "expiresAt", Enabled: true },
    });
  });
});
