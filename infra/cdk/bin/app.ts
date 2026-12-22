import { App } from "aws-cdk-lib";
import { STACK_NAMES } from "../lib/constants/stacks.js";
import { getDeploymentEnv } from "../lib/env/index.js";
import { DataStack } from "../lib/stacks/data-stack.js";

const app = new App();
const env = getDeploymentEnv();

new DataStack(app, STACK_NAMES.data, { env });
