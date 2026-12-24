import { Port, SecurityGroup } from "aws-cdk-lib/aws-ec2";
import { Construct } from "constructs";
import { HTTPS_PORT } from "../constants/network.constants.js";
import type { EndpointSecurityGroupProps } from "../types/network.types.js";

export class EndpointSecurityGroup extends Construct {
  readonly securityGroup: SecurityGroup;

  constructor(scope: Construct, id: string, { vpc, clients }: EndpointSecurityGroupProps) {
    super(scope, id);

    this.securityGroup = new SecurityGroup(this, "SecurityGroup", {
      vpc,
      description: "Interface endpoints: HTTPS from the API and worker tasks",
      allowAllOutbound: false,
    });
    for (const client of clients) {
      this.securityGroup.addIngressRule(client, Port.tcp(HTTPS_PORT), "HTTPS from a task");
    }
  }
}
