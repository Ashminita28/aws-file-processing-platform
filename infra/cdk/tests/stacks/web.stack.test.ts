import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { SITE_DEPLOYMENT_MODE, type SiteDeploymentMode } from "../../lib/constants/web.constants.js";
import { DataStack } from "../../lib/stacks/data.stack.js";
import { EcrStack } from "../../lib/stacks/ecr.stack.js";
import { NetworkStack } from "../../lib/stacks/network.stack.js";
import { ServiceStack } from "../../lib/stacks/service.stack.js";
import { WebStack } from "../../lib/stacks/web.stack.js";

const CACHING_DISABLED_POLICY_ID = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad";
const env = { account: "000000000000", region: "us-east-1" };

const synthWebStack = (deploymentMode: SiteDeploymentMode): Template => {
  // Skips the web build: the tests check the template, not the uploaded files
  const app = new App({ context: { "aws:cdk:bundling-stacks": [] } });
  const data = new DataStack(app, "Data", { env });
  const ecr = new EcrStack(app, "Ecr", { env });
  const network = new NetworkStack(app, "Network", { env });
  const service = new ServiceStack(app, "Service", {
    env,
    uploadsBucket: data.uploadsBucket,
    outputsBucket: data.outputsBucket,
    jobsTable: data.jobsTable,
    jobQueue: data.jobQueue,
    vpc: network.vpc,
    albSecurityGroup: network.albSecurityGroup,
    apiSecurityGroup: network.apiSecurityGroup,
    workerSecurityGroup: network.workerSecurityGroup,
    apiRepository: ecr.apiRepository,
    workerRepository: ecr.workerRepository,
    imageTag: "test-tag",
    taskEndpoints: {},
  });
  return Template.fromStack(
    new WebStack(app, "Web", {
      env,
      loadBalancer: service.loadBalancer,
      originSecret: service.originSecret,
      deploymentMode,
    }),
  );
};

const template = synthWebStack(SITE_DEPLOYMENT_MODE.cdk);
const distributionConfig = () =>
  Object.values(template.findResources("AWS::CloudFront::Distribution"))[0]?.Properties.DistributionConfig;

describe("WebStack", () => {
  it("keeps the web bucket private and deletes it on destroy", () => {
    template.hasResource("AWS::S3::Bucket", {
      Properties: Match.objectLike({
        PublicAccessBlockConfiguration: {
          BlockPublicAcls: true,
          BlockPublicPolicy: true,
          IgnorePublicAcls: true,
          RestrictPublicBuckets: true,
        },
      }),
      DeletionPolicy: "Delete",
    });
    template.resourcePropertiesCountIs("AWS::S3::Bucket", { WebsiteConfiguration: Match.anyValue() }, 0);
  });

  it("serves the bucket through Origin Access Control, readable only by this distribution", () => {
    template.hasResourceProperties("AWS::CloudFront::OriginAccessControl", {
      OriginAccessControlConfig: Match.objectLike({ OriginAccessControlOriginType: "s3", SigningBehavior: "always" }),
    });
    const s3Origin = distributionConfig().Origins.find((origin: { S3OriginConfig?: unknown }) => origin.S3OriginConfig);
    assert.ok(s3Origin.OriginAccessControlId, "S3 origin has an OAC");
    template.hasResourceProperties("AWS::S3::BucketPolicy", {
      PolicyDocument: {
        Statement: Match.arrayWith([
          Match.objectLike({
            Action: "s3:GetObject",
            Principal: { Service: "cloudfront.amazonaws.com" },
            Condition: { StringEquals: { "AWS:SourceArn": Match.anyValue() } },
          }),
        ]),
      },
    });
  });

  it("sends /api/* to the load balancer with every method, no caching and the secret header", () => {
    const [api, ...others] = distributionConfig().CacheBehaviors;
    assert.deepEqual(others, []);
    assert.equal(api.PathPattern, "/api/*");
    assert.equal(api.CachePolicyId, CACHING_DISABLED_POLICY_ID);
    assert.deepEqual([...api.AllowedMethods].sort(), ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH", "POST", "PUT"]);

    const origin = distributionConfig().Origins.find((item: { Id: string }) => item.Id === api.TargetOriginId);
    assert.equal(origin.CustomOriginConfig.OriginProtocolPolicy, "http-only");
    const [header] = origin.OriginCustomHeaders;
    assert.equal(header.HeaderName, "x-origin-verify");
    assert.match(JSON.stringify(header.HeaderValue), /\{\{resolve:secretsmanager:/);
  });

  it("redirects HTTP to HTTPS on every behaviour", () => {
    const config = distributionConfig();
    assert.equal(config.DefaultCacheBehavior.ViewerProtocolPolicy, "redirect-to-https");
    for (const behavior of config.CacheBehaviors) assert.equal(behavior.ViewerProtocolPolicy, "redirect-to-https");
  });

  it("uploads the site with BucketDeployment on AWS, and leaves it to web:publish on Floci", () => {
    template.resourceCountIs("Custom::CDKBucketDeployment", 1);
    synthWebStack(SITE_DEPLOYMENT_MODE.script).resourceCountIs("Custom::CDKBucketDeployment", 0);
  });
});
