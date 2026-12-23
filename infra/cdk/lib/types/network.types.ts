import type { StackProps } from "aws-cdk-lib";
import type { ISecurityGroup, IVpc } from "aws-cdk-lib/aws-ec2";

export interface ServiceSecurityGroupsProps {
  vpc: IVpc;
  cloudFrontPrefixListId: string;
}

export interface EndpointSecurityGroupProps {
  vpc: IVpc;
  clients: ISecurityGroup[];
}

export type NetworkStackProps = StackProps;
