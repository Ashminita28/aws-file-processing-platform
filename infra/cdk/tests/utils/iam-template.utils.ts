import type { Template } from "aws-cdk-lib/assertions";

export interface PolicyStatementJson {
  Effect: string;
  Action: string | string[];
  Resource: unknown;
}

export const getPolicyStatements = (template: Template): PolicyStatementJson[] =>
  Object.values(template.findResources("AWS::IAM::Policy")).flatMap(
    (policy) => policy.Properties.PolicyDocument.Statement as PolicyStatementJson[],
  );

export const toActions = (statement: PolicyStatementJson): string[] => [statement.Action].flat();

export const toResourceStrings = (statement: PolicyStatementJson): string[] =>
  [statement.Resource].flat().map((resource) => JSON.stringify(resource));
