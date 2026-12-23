import type { RegistryCredentials } from "../types/image.types.js";

export const toRegistryCredentials = (authorizationToken: string): RegistryCredentials => {
  const decoded = Buffer.from(authorizationToken, "base64").toString("utf8");
  const separator = decoded.indexOf(":");
  if (separator <= 0) throw new Error("ECR returned an authorization token without a user name");
  return { username: decoded.slice(0, separator), password: decoded.slice(separator + 1) };
};

// The registry is taken from the repository URI because Floci's path-style URIs
// (localhost:4566/<account>/<region>/<repo>) do not match the proxy endpoint it reports.
export const toRegistryHost = (repositoryUri: string): string => {
  const [host] = repositoryUri.split("/");
  if (!host) throw new Error(`Repository URI has no registry host: ${repositoryUri}`);
  return host;
};

export const toImageReference = (repositoryUri: string, tag: string): string => `${repositoryUri}:${tag}`;
