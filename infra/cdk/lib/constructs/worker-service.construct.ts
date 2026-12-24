import { SubnetType } from "aws-cdk-lib/aws-ec2";
import { FargateService, FargateTaskDefinition } from "aws-cdk-lib/aws-ecs";
import type { LogGroup } from "aws-cdk-lib/aws-logs";
import { Construct } from "constructs";
import {
  CONTAINER_NAMES,
  DESIRED_TASK_COUNT,
  MIN_HEALTHY_PERCENT,
  TASK_CPU,
  TASK_MEMORY_MB,
} from "../constants/service.constants.js";
import type { WorkerServiceProps } from "../types/service.types.js";
import { toContainerImage } from "../utils/container-image.utils.js";
import { createServiceLogging } from "../utils/service-log.utils.js";

export class WorkerService extends Construct {
  readonly service: FargateService;
  readonly logGroup: LogGroup;

  constructor(scope: Construct, id: string, props: WorkerServiceProps) {
    super(scope, id);
    const { cluster, environment, securityGroup } = props;

    const { logGroup, logging } = createServiceLogging(this, CONTAINER_NAMES.worker);
    this.logGroup = logGroup;

    const taskDefinition = new FargateTaskDefinition(this, "TaskDefinition", {
      cpu: TASK_CPU,
      memoryLimitMiB: TASK_MEMORY_MB,
    });
    taskDefinition.addContainer(CONTAINER_NAMES.worker, {
      image: toContainerImage(props, taskDefinition),
      environment,
      logging,
    });

    props.uploadsBucket.grantRead(taskDefinition.taskRole);
    props.outputsBucket.grantPut(taskDefinition.taskRole);
    props.jobsTable.grantReadWriteData(taskDefinition.taskRole);
    props.jobQueue.grantConsumeMessages(taskDefinition.taskRole);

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
  }
}
