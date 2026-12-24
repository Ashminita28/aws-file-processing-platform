import { CfnOutput, Stack } from "aws-cdk-lib";
import type { SecurityGroup, Vpc } from "aws-cdk-lib/aws-ec2";
import type { Construct } from "constructs";
import { CONTEXT_KEYS } from "../constants/context.constants.js";
import { DEFAULT_CLOUDFRONT_PREFIX_LIST_ID } from "../constants/network.constants.js";
import { OUTPUT_NAMES } from "../constants/stack.constants.js";
import { EndpointSecurityGroup } from "../constructs/endpoint-security-group.construct.js";
import { PrivateNetwork } from "../constructs/private-network.construct.js";
import { ServiceSecurityGroups } from "../constructs/service-security-groups.construct.js";
import type { NetworkStackProps } from "../types/network.types.js";
import { getStringContext } from "../utils/context.utils.js";

export class NetworkStack extends Stack {
  readonly vpc: Vpc;
  readonly albSecurityGroup: SecurityGroup;
  readonly apiSecurityGroup: SecurityGroup;
  readonly workerSecurityGroup: SecurityGroup;

  constructor(scope: Construct, id: string, props?: NetworkStackProps) {
    super(scope, id, props);

    const network = new PrivateNetwork(this, "Network");
    this.vpc = network.vpc;

    const services = new ServiceSecurityGroups(this, "SecurityGroups", {
      vpc: this.vpc,
      cloudFrontPrefixListId: getStringContext(
        this.node,
        CONTEXT_KEYS.cloudFrontPrefixListId,
        DEFAULT_CLOUDFRONT_PREFIX_LIST_ID,
      ),
    });
    this.albSecurityGroup = services.alb;
    this.apiSecurityGroup = services.api;
    this.workerSecurityGroup = services.worker;

    const endpoints = new EndpointSecurityGroup(this, "EndpointSecurityGroup", {
      vpc: this.vpc,
      clients: [services.api, services.worker],
    });
    network.addInterfaceEndpoints(endpoints.securityGroup);

    new CfnOutput(this, OUTPUT_NAMES.vpcId, { value: this.vpc.vpcId });
  }
}
