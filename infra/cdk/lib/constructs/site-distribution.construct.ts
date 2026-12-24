import {
  AllowedMethods,
  CachePolicy,
  Distribution,
  OriginProtocolPolicy,
  OriginRequestPolicy,
  PriceClass,
  ViewerProtocolPolicy,
} from "aws-cdk-lib/aws-cloudfront";
import { HttpOrigin, S3BucketOrigin } from "aws-cdk-lib/aws-cloudfront-origins";
import { Bucket } from "aws-cdk-lib/aws-s3";
import { BucketDeployment } from "aws-cdk-lib/aws-s3-deployment";
import { Construct } from "constructs";
import { ORIGIN_VERIFY_HEADER } from "@fpp/shared";
import { PRIVATE_BUCKET_PROPS } from "../constants/storage.constants.js";
import { API_PATH_PATTERN, SITE_DEPLOYMENT_MODE, WEB_INDEX_DOCUMENT } from "../constants/web.constants.js";
import type { SiteDistributionProps } from "../types/web.types.js";
import { webBuildSource } from "../utils/web-build.utils.js";

export class SiteDistribution extends Construct {
  readonly bucket: Bucket;
  readonly distribution: Distribution;

  constructor(scope: Construct, id: string, props: SiteDistributionProps) {
    const { loadBalancer, originSecret, deploymentMode, apiOriginDomain } = props;
    super(scope, id);

    this.bucket = new Bucket(this, "WebBucket", PRIVATE_BUCKET_PROPS);

    const apiOrigin = new HttpOrigin(apiOriginDomain ?? loadBalancer.loadBalancerDnsName, {
      protocolPolicy: OriginProtocolPolicy.HTTP_ONLY,
      customHeaders: { [ORIGIN_VERIFY_HEADER]: originSecret.secretValue.unsafeUnwrap() },
    });

    this.distribution = new Distribution(this, "Distribution", {
      defaultRootObject: WEB_INDEX_DOCUMENT,
      priceClass: PriceClass.PRICE_CLASS_100,
      defaultBehavior: {
        origin: S3BucketOrigin.withOriginAccessControl(this.bucket),
        viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: CachePolicy.CACHING_OPTIMIZED,
      },
      additionalBehaviors: {
        [API_PATH_PATTERN]: {
          origin: apiOrigin,
          viewerProtocolPolicy: ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          allowedMethods: AllowedMethods.ALLOW_ALL,
          cachePolicy: CachePolicy.CACHING_DISABLED,
          originRequestPolicy: OriginRequestPolicy.ALL_VIEWER_EXCEPT_HOST_HEADER,
        },
      },
    });

    if (deploymentMode !== SITE_DEPLOYMENT_MODE.cdk) return;
    new BucketDeployment(this, "Deployment", {
      sources: [webBuildSource()],
      destinationBucket: this.bucket,
      distribution: this.distribution,
    });
  }
}
