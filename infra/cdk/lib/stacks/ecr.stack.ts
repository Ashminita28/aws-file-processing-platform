import { CfnOutput, Stack, type StackProps } from "aws-cdk-lib";
import type { Repository } from "aws-cdk-lib/aws-ecr";
import type { Construct } from "constructs";
import { OUTPUT_NAMES } from "../constants/stack.constants.js";
import { ServiceRepositories } from "../constructs/service-repositories.construct.js";

export class EcrStack extends Stack {
  readonly apiRepository: Repository;
  readonly workerRepository: Repository;

  constructor(scope: Construct, id: string, props?: StackProps) {
    super(scope, id, props);

    const repositories = new ServiceRepositories(this, "Repositories");
    this.apiRepository = repositories.api;
    this.workerRepository = repositories.worker;

    new CfnOutput(this, OUTPUT_NAMES.apiRepositoryUri, { value: this.apiRepository.repositoryUri });
    new CfnOutput(this, OUTPUT_NAMES.workerRepositoryUri, { value: this.workerRepository.repositoryUri });
  }
}
