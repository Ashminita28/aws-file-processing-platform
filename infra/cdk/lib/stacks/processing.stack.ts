import { CfnOutput, Stack } from "aws-cdk-lib";
import type { Construct } from "constructs";
import { OUTPUT_NAMES } from "../constants/stack.constants.js";
import { UploadValidator } from "../constructs/upload-validator.construct.js";
import type { ProcessingStackProps } from "../types/processing.types.js";

export class ProcessingStack extends Stack {
  constructor(scope: Construct, id: string, { uploadsBucket, jobsTable, jobQueue, ...props }: ProcessingStackProps) {
    super(scope, id, props);

    const validator = new UploadValidator(this, "UploadValidator", { uploadsBucket, jobsTable, jobQueue });

    new CfnOutput(this, OUTPUT_NAMES.validatorFunction, { value: validator.function.functionName });
    new CfnOutput(this, OUTPUT_NAMES.validatorLogGroup, { value: validator.function.logGroup.logGroupName });
  }
}
