import { Peer, Port, SecurityGroup } from "aws-cdk-lib/aws-ec2";
import { Construct } from "constructs";
import { API_CONTAINER_PORT, HTTPS_PORT, HTTP_PORT } from "../constants/network.constants.js";
import type { ServiceSecurityGroupsProps } from "../types/network.types.js";

export class ServiceSecurityGroups extends Construct {
  readonly alb: SecurityGroup;
  readonly api: SecurityGroup;
  readonly worker: SecurityGroup;

  constructor(scope: Construct, id: string, { vpc, cloudFrontPrefixListId }: ServiceSecurityGroupsProps) {
    super(scope, id);

    this.alb = new SecurityGroup(this, "Alb", {
      vpc,
      description: "Load balancer: HTTP and HTTPS from CloudFront only",
      allowAllOutbound: false,
    });
    const cloudFront = Peer.prefixList(cloudFrontPrefixListId);
    this.alb.addIngressRule(cloudFront, Port.tcp(HTTP_PORT), "HTTP from CloudFront");
    this.alb.addIngressRule(cloudFront, Port.tcp(HTTPS_PORT), "HTTPS from CloudFront");

    this.api = new SecurityGroup(this, "Api", {
      vpc,
      description: "API tasks: container port from the load balancer only",
    });
    this.api.addIngressRule(this.alb, Port.tcp(API_CONTAINER_PORT), "API from the load balancer");
    this.alb.addEgressRule(this.api, Port.tcp(API_CONTAINER_PORT), "Forward to API tasks");

    this.worker = new SecurityGroup(this, "Worker", {
      vpc,
      description: "Worker tasks: no inbound traffic",
    });
  }
}
