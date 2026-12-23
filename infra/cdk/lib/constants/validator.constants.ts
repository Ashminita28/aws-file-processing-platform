import { Duration, RemovalPolicy } from "aws-cdk-lib";
import { Architecture, Runtime } from "aws-cdk-lib/aws-lambda";
import { OutputFormat, type BundlingOptions } from "aws-cdk-lib/aws-lambda-nodejs";
import { RetentionDays } from "aws-cdk-lib/aws-logs";

export const VALIDATOR_RUNTIME = Runtime.NODEJS_22_X;

export const VALIDATOR_ARCHITECTURE = Architecture.X86_64;

export const VALIDATOR_HANDLER = "handler";

export const VALIDATOR_TIMEOUT = Duration.seconds(10);

export const VALIDATOR_MEMORY_MB = 256;

export const VALIDATOR_RETRY_ATTEMPTS = 2;

export const VALIDATOR_MAX_EVENT_AGE = Duration.hours(1);

export const VALIDATOR_LOG_RETENTION = RetentionDays.ONE_WEEK;

export const VALIDATOR_LOG_REMOVAL_POLICY = RemovalPolicy.DESTROY;

export const VALIDATOR_LOG_LEVEL = "info";

export const VALIDATOR_NODE_OPTIONS = "--enable-source-maps";

export const VALIDATOR_BUNDLING: BundlingOptions = {
  format: OutputFormat.CJS,
  target: "node22",
  externalModules: [],
  sourceMap: true,
};
