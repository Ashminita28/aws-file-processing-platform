import type { Template } from "aws-cdk-lib/assertions";

type TemplateResource = { Properties?: Record<string, unknown> };

export const findLogicalId = (template: Template, type: string, description: string): string => {
  const matches = Object.entries(template.findResources(type) as Record<string, TemplateResource>).filter(
    ([, resource]) => String(resource.Properties?.GroupDescription ?? "").startsWith(description),
  );
  const [match, ...others] = matches;
  if (!match || others.length > 0) {
    throw new Error(`Expected one ${type} described "${description}", found ${matches.length}`);
  }
  return match[0];
};

export const refersTo = (value: unknown, logicalId: string): boolean => JSON.stringify(value).includes(`"${logicalId}"`);

export const getIngressRules = (template: Template): TemplateResource[] => [
  ...Object.values(template.findResources("AWS::EC2::SecurityGroupIngress") as Record<string, TemplateResource>),
  ...Object.entries(template.findResources("AWS::EC2::SecurityGroup") as Record<string, TemplateResource>).flatMap(
    ([logicalId, group]) =>
      ((group.Properties?.SecurityGroupIngress as Record<string, unknown>[] | undefined) ?? []).map((rule) => ({
        Properties: { ...rule, GroupId: { "Fn::GetAtt": [logicalId, "GroupId"] } },
      })),
  ),
];
