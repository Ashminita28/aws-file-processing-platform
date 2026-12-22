import { CloudFormationClient, DescribeStacksCommand } from "@aws-sdk/client-cloudformation";

export const readStackOutputs = async (stackName: string): Promise<Record<string, string>> => {
  const { Stacks } = await new CloudFormationClient({}).send(new DescribeStacksCommand({ StackName: stackName }));
  const outputs = Stacks?.[0]?.Outputs ?? [];
  return Object.fromEntries(
    outputs.flatMap(({ OutputKey, OutputValue }) => (OutputKey && OutputValue ? [[OutputKey, OutputValue]] : [])),
  );
};
