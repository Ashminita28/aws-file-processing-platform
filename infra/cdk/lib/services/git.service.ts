import { execFileSync } from "node:child_process";
import { REPO_ROOT } from "../constants/path.constants.js";

const git = (...args: string[]): string => execFileSync("git", args, { cwd: REPO_ROOT, encoding: "utf8" });

export const getCommitSha = (): string => git("rev-parse", "HEAD").trim();


export const getUncommittedChanges = (): string[] =>
  git("status", "--porcelain", "--untracked-files=no").split("\n").filter(Boolean);
