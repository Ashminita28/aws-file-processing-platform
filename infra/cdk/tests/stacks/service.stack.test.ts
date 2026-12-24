import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { DataStack } from "../../lib/stacks/data.stack.js";
import { EcrStack } from "../../lib/stacks/ecr.stack.js";
import { NetworkStack } from "../../lib/stacks/network.stack.js";
import { ServiceStack } from "../../lib/stacks/service.stack.js";
import { toActions, type PolicyStatementJson } from "../utils/iam-template.utils.js";

const env = { account: "000000000000", region: "us-east-1" };
const app = new App();
const data = new DataStack(app, "TestDataStack", { env });
const ecr = new EcrStack(app, "TestEcrStack", { env });
const network = new NetworkStack(app, "TestNetworkStack", { env });
const template = Template.fromStack(
  new ServiceStack(app, "TestServiceStack", {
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
  }),
);

const taskRoleStatements = (service: "Api" | "Worker"): PolicyStatementJson[] => {
  const policies = template.findResources("AWS::IAM::Policy");
  const entry = Object.entries(policies).find(([id]) => id.startsWith(`${service}TaskDefinitionTaskRoleDefaultPolicy`));
  assert.ok(entry, `${service} task role policy`);
  return entry[1].Properties.PolicyDocument.Statement as PolicyStatementJson[];
};

describe("ServiceStack", () => {
  it("runs both services on the smallest Fargate size in private subnets without public IPs", () => {
    template.resourceCountIs("AWS::ECS::Service", 2);
    template.allResourcesProperties("AWS::ECS::Service", {
      LaunchType: "FARGATE",
      DesiredCount: 1,
      NetworkConfiguration: {
        AwsvpcConfiguration: Match.objectLike({
          AssignPublicIp: "DISABLED",
          Subnets: Match.arrayWith([Match.objectLike({ "Fn::ImportValue": Match.stringLikeRegexp("PrivateSubnet") })]),
        }),
      },
      DeploymentConfiguration: Match.objectLike({ DeploymentCircuitBreaker: { Enable: true, Rollback: true } }),
    });
    template.allResourcesProperties("AWS::ECS::TaskDefinition", { Cpu: "256", Memory: "512" });
  });

  it("puts only the API behind the load balancer, on port 80 with a /health check", () => {
    template.resourceCountIs("AWS::ElasticLoadBalancingV2::LoadBalancer", 1);
    template.hasResourceProperties("AWS::ElasticLoadBalancingV2::Listener", { Port: 80, Protocol: "HTTP" });
    template.hasResourceProperties("AWS::ElasticLoadBalancingV2::TargetGroup", {
      Port: 3000,
      TargetType: "ip",
      HealthCheckPath: "/health",
    });
    const services = Object.values(template.findResources("AWS::ECS::Service"));
    assert.equal(services.filter((service) => service.Properties.LoadBalancers).length, 1);
  });

  it("adds no security group rules: they all live in NetworkStack", () => {
    template.resourceCountIs("AWS::EC2::SecurityGroupIngress", 0);
    template.resourceCountIs("AWS::EC2::SecurityGroupEgress", 0);
    template.resourceCountIs("AWS::EC2::SecurityGroup", 0);
  });

  it("injects the origin secret from Secrets Manager, not as plain text", () => {
    template.resourceCountIs("AWS::SecretsManager::Secret", 1);
    template.hasResourceProperties("AWS::ECS::TaskDefinition", {
      ContainerDefinitions: [
        Match.objectLike({
          Name: "api",
          Secrets: [{ Name: "ORIGIN_VERIFY_SECRET", ValueFrom: { Ref: Match.stringLikeRegexp("OriginSecret") } }],
          Environment: Match.not(Match.arrayWith([Match.objectLike({ Name: "ORIGIN_VERIFY_SECRET" })])),
        }),
      ],
    });
  });

  it("keeps service logs for a week and deletes them on destroy", () => {
    template.resourceCountIs("AWS::Logs::LogGroup", 2);
    template.allResources("AWS::Logs::LogGroup", { Properties: { RetentionInDays: 7 }, DeletionPolicy: "Delete" });
  });

  it("does not let the API touch the dead-letter queue", () => {
    const statements = JSON.stringify(taskRoleStatements("Api"));
    assert.doesNotMatch(statements, /DeadLetterQueue/);
    assert.match(statements, /sqs:SendMessage/);
  });

  it("does not let the worker delete or overwrite uploads", () => {
    for (const statement of taskRoleStatements("Worker")) {
      const actions = toActions(statement);
      assert.ok(!actions.some((action) => action.startsWith("s3:Delete")), JSON.stringify(actions));
      if (actions.some((action) => action.startsWith("s3:Put"))) {
        assert.doesNotMatch(JSON.stringify(statement.Resource), /Uploads/);
      }
    }
  });
});
