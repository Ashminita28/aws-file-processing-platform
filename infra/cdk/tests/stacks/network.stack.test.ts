import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { App } from "aws-cdk-lib";
import { Template } from "aws-cdk-lib/assertions";
import { NetworkStack } from "../../lib/stacks/network.stack.js";
import { findLogicalId, getIngressRules, refersTo } from "../utils/network-template.utils.js";

const template = Template.fromStack(
  new NetworkStack(new App(), "TestNetworkStack", { env: { account: "000000000000", region: "us-east-1" } }),
);

const sgId = (description: string) => findLogicalId(template, "AWS::EC2::SecurityGroup", description);
const albSg = sgId("Load balancer");
const apiSg = sgId("API tasks");
const workerSg = sgId("Worker tasks");
const endpointSg = sgId("Interface endpoints");
const ingressRules = getIngressRules(template);
const rulesFor = (groupId: string) => ingressRules.filter((rule) => refersTo(rule.Properties?.GroupId, groupId));

describe("NetworkStack", () => {
  it("uses public and isolated subnets in two AZs with no NAT gateway", () => {
    template.resourceCountIs("AWS::EC2::Subnet", 4);
    template.resourceCountIs("AWS::EC2::NatGateway", 0);
    template.resourceCountIs("AWS::EC2::EIP", 0);
  });

  it("routes 0.0.0.0/0 only from public subnets, through the internet gateway", () => {
    const routes = Object.values(template.findResources("AWS::EC2::Route"));
    const defaultRoutes = routes.filter((route) => route.Properties.DestinationCidrBlock === "0.0.0.0/0");
    assert.equal(defaultRoutes.length, 2);
    for (const route of defaultRoutes) {
      assert.ok(route.Properties.GatewayId, "default route goes to the internet gateway");
      assert.match(JSON.stringify(route.Properties.RouteTableId), /PublicSubnet/);
    }
  });

  it("creates the S3 and DynamoDB gateway endpoints on the private route tables", () => {
    const endpoints = Object.values(
      template.findResources("AWS::EC2::VPCEndpoint", { Properties: { VpcEndpointType: "Gateway" } }),
    );
    const serviceNames = endpoints.map((endpoint) => JSON.stringify(endpoint.Properties.ServiceName));
    assert.equal(serviceNames.length, 2);
    assert.ok(serviceNames.some((name) => name.includes(".s3")));
    assert.ok(serviceNames.some((name) => name.includes(".dynamodb")));
    for (const endpoint of endpoints) {
      const routeTables = JSON.stringify(endpoint.Properties.RouteTableIds);
      assert.match(routeTables, /PrivateSubnet/);
      assert.doesNotMatch(routeTables, /PublicSubnet/);
    }
  });

  it("creates the five interface endpoints in the private subnets with private DNS", () => {
    const endpoints = Object.values(
      template.findResources("AWS::EC2::VPCEndpoint", { Properties: { VpcEndpointType: "Interface" } }),
    );
    const services = endpoints.map((endpoint) => String(endpoint.Properties.ServiceName).split(".").slice(3).join("."));
    assert.deepEqual(services.sort(), ["ecr.api", "ecr.dkr", "logs", "secretsmanager", "sqs"]);
    for (const endpoint of endpoints) {
      assert.equal(endpoint.Properties.PrivateDnsEnabled, true);
      assert.match(JSON.stringify(endpoint.Properties.SubnetIds), /PrivateSubnet/);
      assert.deepEqual(endpoint.Properties.SecurityGroupIds, [{ "Fn::GetAtt": [endpointSg, "GroupId"] }]);
    }
  });

  it("lets only CloudFront reach the load balancer on 80 and 443", () => {
    const rules = rulesFor(albSg);
    assert.deepEqual(rules.map((rule) => rule.Properties?.FromPort).sort(), [443, 80]);
    for (const rule of rules) {
      assert.equal(rule.Properties?.SourcePrefixListId, "pl-3b927c52");
      assert.equal(rule.Properties?.CidrIp, undefined);
    }
  });

  it("lets only the load balancer reach API tasks, on the container port", () => {
    const [rule, ...others] = rulesFor(apiSg);
    assert.ok(rule);
    assert.deepEqual(others, []);
    assert.equal(rule.Properties?.FromPort, 3000);
    assert.equal(rule.Properties?.ToPort, 3000);
    assert.ok(refersTo(rule.Properties?.SourceSecurityGroupId, albSg));
  });

  it("allows no inbound traffic to worker tasks", () => {
    assert.deepEqual(rulesFor(workerSg), []);
  });

  it("lets only API and worker tasks reach the interface endpoints on 443", () => {
    const rules = rulesFor(endpointSg);
    assert.equal(rules.length, 2);
    for (const rule of rules) assert.equal(rule.Properties?.FromPort, 443);
    const sources = rules.map((rule) => JSON.stringify(rule.Properties?.SourceSecurityGroupId));
    assert.ok(sources.some((source) => source.includes(apiSg)));
    assert.ok(sources.some((source) => source.includes(workerSg)));
  });

  it("opens no security group to 0.0.0.0/0 inbound", () => {
    for (const rule of ingressRules) {
      assert.notEqual(rule.Properties?.CidrIp, "0.0.0.0/0");
      assert.notEqual(rule.Properties?.CidrIpv6, "::/0");
    }
  });
});
