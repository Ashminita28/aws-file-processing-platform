import { ContainerImage } from "aws-cdk-lib/aws-ecs";
import type { FargateTaskDefinition } from "aws-cdk-lib/aws-ecs";
import type { TaskSettings } from "../types/service.types.js";

// On AWS the image comes from the repository. On Floci the registry address CDK builds does not resolve,
// so TASK_IMAGE_REGISTRY points the task at Floci's path-style registry instead.
export const toContainerImage = (
  { repository, imageTag, imageRegistry }: TaskSettings,
  taskDefinition: FargateTaskDefinition,
): ContainerImage => {
  if (!imageRegistry) return ContainerImage.fromEcrRepository(repository, imageTag);
  repository.grantPull(taskDefinition.obtainExecutionRole());
  return ContainerImage.fromRegistry(`${imageRegistry}/${repository.repositoryName}:${imageTag}`);
};
