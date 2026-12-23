import { App, CliCredentialsStackSynthesizer } from "aws-cdk-lib";
import { STACK_NAMES } from "../lib/constants/stack.constants.js";
import { getDeploymentEnv } from "../lib/env/deployment.env.js";
import { DataStack } from "../lib/stacks/data.stack.js";
import { ProcessingStack } from "../lib/stacks/processing.stack.js";

const app = new App();
const env = getDeploymentEnv();
const synthesizer = () => new CliCredentialsStackSynthesizer();

const data = new DataStack(app, STACK_NAMES.data, { env, synthesizer: synthesizer() });

new ProcessingStack(app, STACK_NAMES.processing, {
  env,
  synthesizer: synthesizer(),
  uploadsBucket: data.uploadsBucket,
  jobsTable: data.jobsTable,
  jobQueue: data.jobQueue,
});
