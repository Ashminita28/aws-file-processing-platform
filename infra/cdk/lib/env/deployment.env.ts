import type { Environment } from "aws-cdk-lib";
import { requireEnv } from "../utils/env.utils.js";

export const getDeploymentEnv = (): Environment => ({
  account: requireEnv("CDK_DEFAULT_ACCOUNT"),
  region: requireEnv("CDK_DEFAULT_REGION"),
});
