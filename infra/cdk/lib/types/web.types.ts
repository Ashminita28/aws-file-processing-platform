import type { StackProps } from "aws-cdk-lib";
import type { IApplicationLoadBalancer } from "aws-cdk-lib/aws-elasticloadbalancingv2";
import type { ISecret } from "aws-cdk-lib/aws-secretsmanager";
import type { SiteDeploymentMode } from "../constants/web.constants.js";

export interface SiteDistributionProps {
  loadBalancer: IApplicationLoadBalancer;
  originSecret: ISecret;
  deploymentMode: SiteDeploymentMode;
  apiOriginDomain?: string;
}

export type WebStackProps = StackProps & SiteDistributionProps;

export interface WebFile {
  key: string;
  path: string;
  contentType: string;
  cacheControl: string;
}
