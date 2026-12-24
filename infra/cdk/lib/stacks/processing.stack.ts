import { CfnOutput, Stack } from "aws-cdk-lib";
import type { IFunction } from "aws-cdk-lib/aws-lambda";
import type { ILogGroup } from "aws-cdk-lib/aws-logs";
import type { Construct } from "constructs";
import { OUTPUT_NAMES } from "../constants/stack.constants.js";
import { UploadValidator } from "../constructs/upload-validator.construct.js";
import type { ProcessingStackProps } from "../types/processing.types.js";

export class ProcessingStack extends Stack {
  readonly validatorFunction: IFunction;
  readonly validatorLogGroup: ILogGroup;

  constructor(scope: Construct, id: string, { uploadsBucket, jobsTable, jobQueue, ...props }: ProcessingStackProps) {
    super(scope, id, props);

    const validator = new UploadValidator(this, "UploadValidator", { uploadsBucket, jobsTable, jobQueue });
    this.validatorFunction = validator.function;
    this.validatorLogGroup = validator.function.logGroup;

    new CfnOutput(this, OUTPUT_NAMES.validatorFunction, { value: validator.function.functionName });
    new CfnOutput(this, OUTPUT_NAMES.validatorLogGroup, { value: validator.function.logGroup.logGroupName });
  }
}
