import { CfnOutput, Stack } from "aws-cdk-lib";
import { SecurityGroup } from "aws-cdk-lib/aws-ec2";
import { Cluster } from "aws-cdk-lib/aws-ecs";
import type { ApplicationLoadBalancer } from "aws-cdk-lib/aws-elasticloadbalancingv2";
import type { LogGroup } from "aws-cdk-lib/aws-logs";
import type { Secret } from "aws-cdk-lib/aws-secretsmanager";
import type { Construct } from "constructs";
import { SERVICE_LOG_LEVEL } from "../constants/service.constants.js";
import { OUTPUT_NAMES } from "../constants/stack.constants.js";
import { ApiService } from "../constructs/api-service.construct.js";
import { OriginSecret } from "../constructs/origin-secret.construct.js";
import { WorkerService } from "../constructs/worker-service.construct.js";
import type { ServiceStackProps } from "../types/service.types.js";
import { toTaskEnvironment } from "../utils/task-environment.utils.js";

export class ServiceStack extends Stack {
  readonly loadBalancer: ApplicationLoadBalancer;
  readonly originSecret: Secret;
  readonly apiLogGroup: LogGroup;
  readonly workerLogGroup: LogGroup;

  constructor(scope: Construct, id: string, props: ServiceStackProps) {
    super(scope, id, props);
    const { vpc, apiRepository, workerRepository, imageTag, taskEndpoints } = props;
    const resources = {
      uploadsBucket: props.uploadsBucket,
      outputsBucket: props.outputsBucket,
      jobsTable: props.jobsTable,
      jobQueue: props.jobQueue,
    };


    const importGroup = (groupId: string, group: { securityGroupId: string }) =>
      SecurityGroup.fromSecurityGroupId(this, groupId, group.securityGroupId, { mutable: false });

    const cluster = new Cluster(this, "Cluster", { vpc });
    this.originSecret = new OriginSecret(this, "OriginSecret").secret;
    const environment = toTaskEnvironment(this.region, resources, taskEndpoints, SERVICE_LOG_LEVEL);

    const api = new ApiService(this, "Api", {
      ...resources,
      cluster,
      vpc,
      repository: apiRepository,
      imageTag,
      imageRegistry: taskEndpoints.imageRegistry,
      environment: {
        ...environment,
        ...(taskEndpoints.s3PresignEndpoint ? { S3_PRESIGN_ENDPOINT: taskEndpoints.s3PresignEndpoint } : {}),
      },
      securityGroup: importGroup("ApiSecurityGroup", props.apiSecurityGroup),
      albSecurityGroup: importGroup("AlbSecurityGroup", props.albSecurityGroup),
      originSecret: this.originSecret,
    });

    const worker = new WorkerService(this, "Worker", {
      ...resources,
      cluster,
      repository: workerRepository,
      imageTag,
      imageRegistry: taskEndpoints.imageRegistry,
      environment,
      securityGroup: importGroup("WorkerSecurityGroup", props.workerSecurityGroup),
    });

    this.loadBalancer = api.loadBalancer;
    this.apiLogGroup = api.logGroup;
    this.workerLogGroup = worker.logGroup;

    new CfnOutput(this, OUTPUT_NAMES.loadBalancerDnsName, { value: api.loadBalancer.loadBalancerDnsName });
    new CfnOutput(this, OUTPUT_NAMES.clusterName, { value: cluster.clusterName });
    new CfnOutput(this, OUTPUT_NAMES.apiServiceName, { value: api.service.serviceName });
    new CfnOutput(this, OUTPUT_NAMES.workerServiceName, { value: worker.service.serviceName });
    new CfnOutput(this, OUTPUT_NAMES.apiLogGroup, { value: api.logGroup.logGroupName });
    new CfnOutput(this, OUTPUT_NAMES.workerLogGroup, { value: worker.logGroup.logGroupName });
    new CfnOutput(this, OUTPUT_NAMES.originSecretArn, { value: this.originSecret.secretArn });
  }
}
