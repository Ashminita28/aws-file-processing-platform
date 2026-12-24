import type { Node } from "constructs";

export const getStringContext = (node: Node, key: string, fallback: string): string => {
  const value: unknown = node.tryGetContext(key);
  return typeof value === "string" && value.length > 0 ? value : fallback;
};
