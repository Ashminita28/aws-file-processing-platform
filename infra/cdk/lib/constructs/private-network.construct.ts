import {
  GatewayVpcEndpointAwsService,
  InterfaceVpcEndpointAwsService,
  type ISecurityGroup,
  SubnetType,
  Vpc,
} from "aws-cdk-lib/aws-ec2";
import { Construct } from "constructs";
import { MAX_AZS, SUBNET_CIDR_MASK, SUBNET_NAMES } from "../constants/network.constants.js";

const GATEWAY_ENDPOINTS = {
  S3: GatewayVpcEndpointAwsService.S3,
  DynamoDb: GatewayVpcEndpointAwsService.DYNAMODB,
};

const INTERFACE_ENDPOINTS = {
  EcrApi: InterfaceVpcEndpointAwsService.ECR,
  EcrDocker: InterfaceVpcEndpointAwsService.ECR_DOCKER,
  Logs: InterfaceVpcEndpointAwsService.CLOUDWATCH_LOGS,
  Sqs: InterfaceVpcEndpointAwsService.SQS,
  SecretsManager: InterfaceVpcEndpointAwsService.SECRETS_MANAGER,
};

export class PrivateNetwork extends Construct {
  readonly vpc: Vpc;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    this.vpc = new Vpc(this, "Vpc", {
      maxAzs: MAX_AZS,
      natGateways: 0,
      subnetConfiguration: [
        { name: SUBNET_NAMES.public, subnetType: SubnetType.PUBLIC, cidrMask: SUBNET_CIDR_MASK },
        { name: SUBNET_NAMES.private, subnetType: SubnetType.PRIVATE_ISOLATED, cidrMask: SUBNET_CIDR_MASK },
      ],
    });

    const privateSubnets = [{ subnetType: SubnetType.PRIVATE_ISOLATED }];
    for (const [name, service] of Object.entries(GATEWAY_ENDPOINTS)) {
      this.vpc.addGatewayEndpoint(`${name}Endpoint`, { service, subnets: privateSubnets });
    }
  }

  addInterfaceEndpoints(securityGroup: ISecurityGroup): void {
    for (const [name, service] of Object.entries(INTERFACE_ENDPOINTS)) {
      this.vpc.addInterfaceEndpoint(`${name}Endpoint`, {
        service,
        subnets: { subnetType: SubnetType.PRIVATE_ISOLATED },
        securityGroups: [securityGroup],
        // Access is granted by the security group rules, not by the whole VPC range
        open: false,
        privateDnsEnabled: true,
      });
    }
  }
}
