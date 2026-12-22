export const upsertEnvLines = (content: string, values: Readonly<Record<string, string>>): string => {
  const lines = content.trimEnd().split(/\r?\n/);
  for (const [name, value] of Object.entries(values)) {
    const index = lines.findIndex((line) => line.startsWith(`${name}=`));
    if (index === -1) lines.push(`${name}=${value}`);
    else lines[index] = `${name}=${value}`;
  }
  return `${lines.join("\n").trimEnd()}\n`;
};

export const mapOutputsToEnv = (
  outputs: Readonly<Record<string, string>>,
  mapping: Readonly<Record<string, string>>,
  stackName: string,
): Record<string, string> =>
  Object.fromEntries(
    Object.entries(mapping).map(([outputName, envName]) => {
      const value = outputs[outputName];
      if (!value) throw new Error(`Stack ${stackName} has no output ${outputName}. Is it deployed?`);
      return [envName, value];
    }),
  );
