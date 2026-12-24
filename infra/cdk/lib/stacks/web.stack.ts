import { CfnOutput, Stack } from "aws-cdk-lib";
import type { Construct } from "constructs";
import { OUTPUT_NAMES } from "../constants/stack.constants.js";
import { SiteDistribution } from "../constructs/site-distribution.construct.js";
import type { WebStackProps } from "../types/web.types.js";

export class WebStack extends Stack {
  constructor(scope: Construct, id: string, props: WebStackProps) {
    const { loadBalancer, originSecret, deploymentMode, apiOriginDomain, ...stackProps } = props;
    super(scope, id, stackProps);

    const site = new SiteDistribution(this, "Site", { loadBalancer, originSecret, deploymentMode, apiOriginDomain });

    new CfnOutput(this, OUTPUT_NAMES.distributionId, { value: site.distribution.distributionId });
    new CfnOutput(this, OUTPUT_NAMES.distributionDomainName, { value: site.distribution.distributionDomainName });
    new CfnOutput(this, OUTPUT_NAMES.webBucket, { value: site.bucket.bucketName });
  }
}
