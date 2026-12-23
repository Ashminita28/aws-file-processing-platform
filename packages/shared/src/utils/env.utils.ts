import type { z } from "zod";

export const parseEnv = <T extends z.ZodType>(schema: T, source: NodeJS.ProcessEnv = process.env): z.output<T> => {
  const result = schema.safeParse(source);
  if (!result.success) {
    const problems = result.error.issues.map((issue) => `  ${issue.path.join(".")}: ${issue.message}`).join("\n");
    throw new Error(`Invalid environment variables:\n${problems}`);
  }
  return result.data;
};
