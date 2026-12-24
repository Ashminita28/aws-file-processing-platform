import { execFileSync } from "node:child_process";
import { REPO_ROOT } from "../constants/path.constants.js";
import type { RegistryLogin } from "../types/image.types.js";

const docker = (args: string[], input?: string): void => {
  execFileSync("docker", args, { cwd: REPO_ROOT, input, stdio: [input ? "pipe" : "inherit", "inherit", "inherit"] });
};

export const loginToRegistry = ({ registry, username, password }: RegistryLogin): void =>
  docker(["login", "--username", username, "--password-stdin", registry], password);

export const buildImage = (dockerfile: string, imageReference: string): void =>
  docker(["build", "--file", dockerfile, "--tag", imageReference, "."]);

export const pushImage = (imageReference: string): void => docker(["push", imageReference]);
