import { describe, it } from "node:test";
import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { EcrStack } from "../../lib/stacks/ecr.stack.js";

const template = Template.fromStack(
  new EcrStack(new App(), "TestEcrStack", { env: { account: "000000000000", region: "us-east-1" } }),
);

describe("EcrStack", () => {
  it("creates one repository per service", () => {
    template.resourceCountIs("AWS::ECR::Repository", 2);
    template.hasResourceProperties("AWS::ECR::Repository", { RepositoryName: "fpp/api" });
    template.hasResourceProperties("AWS::ECR::Repository", { RepositoryName: "fpp/worker" });
  });

  it("keeps tags immutable, scans on push and expires old images", () => {
    template.allResourcesProperties("AWS::ECR::Repository", {
      ImageTagMutability: "IMMUTABLE",
      ImageScanningConfiguration: { ScanOnPush: true },
      LifecyclePolicy: { LifecyclePolicyText: Match.stringLikeRegexp('"countNumber":10') },
    });
  });

  it("empties and deletes both repositories on destroy", () => {
    template.allResources("AWS::ECR::Repository", {
      Properties: Match.objectLike({ EmptyOnDelete: true }),
      DeletionPolicy: "Delete",
    });
  });
});
