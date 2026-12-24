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

  it("sends a job to the dead-letter queue after three failed receives", () => {
    const dlq = template.findResources("AWS::SQS::Queue", { Properties: { MessageRetentionPeriod: 1209600 } });
    const [dlqId] = Object.keys(dlq);
    template.hasResourceProperties("AWS::SQS::Queue", {
      VisibilityTimeout: 60,
      RedrivePolicy: { deadLetterTargetArn: { "Fn::GetAtt": [dlqId, "Arn"] }, maxReceiveCount: 3 },
    });
  });

  it("removes both queues on destroy", () => {
    template.resourceCountIs("AWS::SQS::Queue", 2);
    template.allResources("AWS::SQS::Queue", { DeletionPolicy: "Delete" });
  });
});

describe("DataStack upload CORS", () => {
  it("adds the site's address to the allowed upload origins", () => {
    const app = new App({ context: { siteOrigin: "https://d111111abcdef8.cloudfront.net" } });
    Template.fromStack(new DataStack(app, "SiteDataStack", { env: { account: "000000000000", region: "us-east-1" } }))
      .hasResourceProperties("AWS::S3::Bucket", {
        CorsConfiguration: {
          CorsRules: [
            Match.objectLike({ AllowedOrigins: ["http://localhost:5173", "https://d111111abcdef8.cloudfront.net"] }),
          ],
        },
      });
  });
});
