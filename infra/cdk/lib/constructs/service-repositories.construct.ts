import { RemovalPolicy } from "aws-cdk-lib";
import { Repository, TagMutability } from "aws-cdk-lib/aws-ecr";
import { Construct } from "constructs";
import { MAX_IMAGE_COUNT, REPOSITORY_NAMES } from "../constants/ecr.constants.js";

export class ServiceRepositories extends Construct {
  readonly api: Repository;
  readonly worker: Repository;

  constructor(scope: Construct, id: string) {
    super(scope, id);

    this.api = this.createRepository("Api", REPOSITORY_NAMES.api);
    this.worker = this.createRepository("Worker", REPOSITORY_NAMES.worker);
  }

  private createRepository(id: string, repositoryName: string): Repository {
    return new Repository(this, id, {
      repositoryName,
      imageTagMutability: TagMutability.IMMUTABLE,
      imageScanOnPush: true,
      lifecycleRules: [{ maxImageCount: MAX_IMAGE_COUNT }],
      emptyOnDelete: true,
      removalPolicy: RemovalPolicy.DESTROY,
    });
  }
}
