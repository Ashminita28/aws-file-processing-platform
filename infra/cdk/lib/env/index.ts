import type { Environment } from "aws-cdk-lib";

const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
};

/** Account and Region that every stack is deployed to. */
export const getDeploymentEnv = (): Environment => ({
  account: requireEnv("CDK_DEFAULT_ACCOUNT"),
  region: requireEnv("CDK_DEFAULT_REGION"),
});
