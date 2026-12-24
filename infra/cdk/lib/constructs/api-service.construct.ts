import { SubnetType } from "aws-cdk-lib/aws-ec2";
import {
  FargateService,
  FargateTaskDefinition,
  Secret as EcsSecret,
} from "aws-cdk-lib/aws-ecs";
import {
  ApplicationLoadBalancer,
  ApplicationProtocol,
  type ApplicationListener,
} from "aws-cdk-lib/aws-elasticloadbalancingv2";
import type { LogGroup } from "aws-cdk-lib/aws-logs";
import { Construct } from "constructs";
import { ALB_LISTENER_PORT, API_CONTAINER_PORT } from "../constants/network.constants.js";
import {
  API_DEREGISTRATION_DELAY,
  API_HEALTH_CHECK,
  CONTAINER_NAMES,
  DESIRED_TASK_COUNT,
  MIN_HEALTHY_PERCENT,
  ORIGIN_SECRET_ENV_VAR,
  TASK_CPU,
  TASK_MEMORY_MB,
} from "../constants/service.constants.js";
import type { ApiServiceProps } from "../types/service.types.js";
import { toContainerImage } from "../utils/container-image.utils.js";
import { createServiceLogging } from "../utils/service-log.utils.js";

export class ApiService extends Construct {
  readonly service: FargateService;
  readonly loadBalancer: ApplicationLoadBalancer;
  readonly listener: ApplicationListener;
  readonly logGroup: LogGroup;

  constructor(scope: Construct, id: string, props: ApiServiceProps) {
    super(scope, id);
    const { cluster, environment, vpc, securityGroup, albSecurityGroup, originSecret } = props;

    const { logGroup, logging } = createServiceLogging(this, CONTAINER_NAMES.api);
    this.logGroup = logGroup;

    const taskDefinition = new FargateTaskDefinition(this, "TaskDefinition", {
      cpu: TASK_CPU,
      memoryLimitMiB: TASK_MEMORY_MB,
    });
    taskDefinition.addContainer(CONTAINER_NAMES.api, {
      image: toContainerImage(props, taskDefinition),
      environment: { ...environment, API_PORT: String(API_CONTAINER_PORT) },
      secrets: { [ORIGIN_SECRET_ENV_VAR]: EcsSecret.fromSecretsManager(originSecret) },
      portMappings: [{ containerPort: API_CONTAINER_PORT }],
      logging,
    });

    
    props.jobsTable.grantReadWriteData(taskDefinition.taskRole);
    props.uploadsBucket.grantPut(taskDefinition.taskRole);
    props.outputsBucket.grantRead(taskDefinition.taskRole);
    props.jobQueue.grantSendMessages(taskDefinition.taskRole);

    this.service = new FargateService(this, "Service", {
      cluster,
      taskDefinition,
      desiredCount: DESIRED_TASK_COUNT,
      minHealthyPercent: MIN_HEALTHY_PERCENT,
      assignPublicIp: false,
      vpcSubnets: { subnetType: SubnetType.PRIVATE_ISOLATED },
      securityGroups: [securityGroup],
      circuitBreaker: { rollback: true },
    });

    this.loadBalancer = new ApplicationLoadBalancer(this, "LoadBalancer", {
      vpc,
      internetFacing: true,
      vpcSubnets: { subnetType: SubnetType.PUBLIC },
      securityGroup: albSecurityGroup,
    });

    
    this.listener = this.loadBalancer.addListener("Http", {
      port: ALB_LISTENER_PORT,
      protocol: ApplicationProtocol.HTTP,
      open: false,
    });
    this.listener.addTargets("Api", {
      port: API_CONTAINER_PORT,
      protocol: ApplicationProtocol.HTTP,
      targets: [this.service],
      healthCheck: { ...API_HEALTH_CHECK },
      deregistrationDelay: API_DEREGISTRATION_DELAY,
    });
  }
}
