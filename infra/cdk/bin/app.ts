import { App, CliCredentialsStackSynthesizer } from "aws-cdk-lib";
import { STACK_NAMES } from "../lib/constants/stack.constants.js";
import { getDeploymentEnv } from "../lib/env/deployment.env.js";
import { shouldSaveTraceQuery } from "../lib/env/monitoring.env.js";
import { getTaskEndpointEnv } from "../lib/env/task.env.js";
import { getApiOriginDomainOverride, getSiteDeploymentMode } from "../lib/env/web.env.js";
import { DataStack } from "../lib/stacks/data.stack.js";
import { EcrStack } from "../lib/stacks/ecr.stack.js";
import { MonitoringStack } from "../lib/stacks/monitoring.stack.js";
import { NetworkStack } from "../lib/stacks/network.stack.js";
import { ProcessingStack } from "../lib/stacks/processing.stack.js";
import { ServiceStack } from "../lib/stacks/service.stack.js";
import { WebStack } from "../lib/stacks/web.stack.js";
import { getImageTag } from "../lib/utils/image-tag.utils.js";

const app = new App();
const env = getDeploymentEnv();
const synthesizer = () => new CliCredentialsStackSynthesizer();
const stackProps = () => ({ env, synthesizer: synthesizer() });

const data = new DataStack(app, STACK_NAMES.data, stackProps());

const processing = new ProcessingStack(app, STACK_NAMES.processing, {
  ...stackProps(),
  uploadsBucket: data.uploadsBucket,
  jobsTable: data.jobsTable,
  jobQueue: data.jobQueue,
});

const ecr = new EcrStack(app, STACK_NAMES.ecr, stackProps());

const network = new NetworkStack(app, STACK_NAMES.network, stackProps());

const service = new ServiceStack(app, STACK_NAMES.service, {
  ...stackProps(),
  uploadsBucket: data.uploadsBucket,
  outputsBucket: data.outputsBucket,
  jobsTable: data.jobsTable,
  jobQueue: data.jobQueue,
  vpc: network.vpc,
  albSecurityGroup: network.albSecurityGroup,
  apiSecurityGroup: network.apiSecurityGroup,
  workerSecurityGroup: network.workerSecurityGroup,
  apiRepository: ecr.apiRepository,
  workerRepository: ecr.workerRepository,
  imageTag: getImageTag(app.node),
  taskEndpoints: getTaskEndpointEnv(),
});

new WebStack(app, STACK_NAMES.web, {
  ...stackProps(),
  loadBalancer: service.loadBalancer,
  originSecret: service.originSecret,
  deploymentMode: getSiteDeploymentMode(),
  apiOriginDomain: getApiOriginDomainOverride(),
});

new MonitoringStack(app, STACK_NAMES.monitoring, {
  ...stackProps(),
  deadLetterQueue: data.jobDeadLetterQueue,
  validatorFunction: processing.validatorFunction,
  logGroups: [service.apiLogGroup, processing.validatorLogGroup, service.workerLogGroup],
  saveTraceQuery: shouldSaveTraceQuery(),
});
