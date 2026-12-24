import type { Node } from "constructs";
import { CONTEXT_KEYS } from "../constants/context.constants.js";
import { getCommitSha } from "../services/git.service.js";
import { getStringContext } from "./context.utils.js";

// Deploys the images pushed for the current commit unless -c imageTag=<sha> picks another
export const getImageTag = (node: Node): string => getStringContext(node, CONTEXT_KEYS.imageTag, getCommitSha());
