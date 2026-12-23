import { Rule } from "aws-cdk-lib/aws-events";
import { LambdaFunction } from "aws-cdk-lib/aws-events-targets";
import { PolicyStatement, Role, ServicePrincipal } from "aws-cdk-lib/aws-iam";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { LogGroup } from "aws-cdk-lib/aws-logs";
import { Construct } from "constructs";
import { UPLOADS_PREFIX } from "@fpp/shared";
import { OBJECT_CREATED_DETAIL_TYPE, S3_EVENT_SOURCE } from "../constants/event.constants.js";
import { LAMBDA_SERVICE_PRINCIPAL, VALIDATOR_ACTIONS } from "../constants/iam.constants.js";
import { REPO_ROOT, ROOT_LOCK_FILE, VALIDATOR_ENTRY } from "../constants/path.constants.js";
import {
  VALIDATOR_ARCHITECTURE,
  VALIDATOR_BUNDLING,
  VALIDATOR_HANDLER,
  VALIDATOR_LOG_LEVEL,
  VALIDATOR_LOG_REMOVAL_POLICY,
  VALIDATOR_LOG_RETENTION,
  VALIDATOR_MAX_EVENT_AGE,
  VALIDATOR_MEMORY_MB,
  VALIDATOR_NODE_OPTIONS,
  VALIDATOR_RETRY_ATTEMPTS,
  VALIDATOR_RUNTIME,
  VALIDATOR_TIMEOUT,
} from "../constants/validator.constants.js";
import type { ValidatorResources } from "../types/processing.types.js";

export class UploadValidator extends Construct {
  readonly function: NodejsFunction;
  readonly role: Role;
  readonly rule: Rule;

  constructor(scope: Construct, id: string, { uploadsBucket, jobsTable, jobQueue }: ValidatorResources) {
    super(scope, id);

    const logGroup = new LogGroup(this, "LogGroup", {
      retention: VALIDATOR_LOG_RETENTION,
      removalPolicy: VALIDATOR_LOG_REMOVAL_POLICY,
    });

    this.role = new Role(this, "Role", { assumedBy: new ServicePrincipal(LAMBDA_SERVICE_PRINCIPAL) });
    this.role.addToPolicy(
      new PolicyStatement({ actions: [...VALIDATOR_ACTIONS.writeLogs], resources: [logGroup.logGroupArn] }),
    );
    this.role.addToPolicy(
      new PolicyStatement({
        actions: [...VALIDATOR_ACTIONS.readUpload],
        resources: [uploadsBucket.arnForObjects(`${UPLOADS_PREFIX}*`)],
      }),
    );
    this.role.addToPolicy(
      new PolicyStatement({ actions: [...VALIDATOR_ACTIONS.readAndUpdateJob], resources: [jobsTable.tableArn] }),
    );
    this.role.addToPolicy(
      new PolicyStatement({ actions: [...VALIDATOR_ACTIONS.sendJob], resources: [jobQueue.queueArn] }),
    );

    this.function = new NodejsFunction(this, "Function", {
      role: this.role,
      entry: VALIDATOR_ENTRY,
      handler: VALIDATOR_HANDLER,
      projectRoot: REPO_ROOT,
      depsLockFilePath: ROOT_LOCK_FILE,
      runtime: VALIDATOR_RUNTIME,
      architecture: VALIDATOR_ARCHITECTURE,
      timeout: VALIDATOR_TIMEOUT,
      memorySize: VALIDATOR_MEMORY_MB,
      logGroup,
      bundling: VALIDATOR_BUNDLING,
      environment: {
        JOBS_TABLE: jobsTable.tableName,
        JOB_QUEUE_URL: jobQueue.queueUrl,
        LOG_LEVEL: VALIDATOR_LOG_LEVEL,
        NODE_OPTIONS: VALIDATOR_NODE_OPTIONS,
      },
    });

    this.rule = new Rule(this, "UploadCreatedRule", {
      eventPattern: {
        source: [S3_EVENT_SOURCE],
        detailType: [OBJECT_CREATED_DETAIL_TYPE],
        detail: {
          bucket: { name: [uploadsBucket.bucketName] },
          object: { key: [{ prefix: UPLOADS_PREFIX }] },
        },
      },
      targets: [
        new LambdaFunction(this.function, {
          retryAttempts: VALIDATOR_RETRY_ATTEMPTS,
          maxEventAge: VALIDATOR_MAX_EVENT_AGE,
        }),
      ],
    });
  }
}
