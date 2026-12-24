import type { StackProps } from "aws-cdk-lib";
import type { ITable } from "aws-cdk-lib/aws-dynamodb";
import type { ISecurityGroup, IVpc } from "aws-cdk-lib/aws-ec2";
import type { IRepository } from "aws-cdk-lib/aws-ecr";
import type { ICluster } from "aws-cdk-lib/aws-ecs";
import type { IBucket } from "aws-cdk-lib/aws-s3";
import type { ISecret } from "aws-cdk-lib/aws-secretsmanager";
import type { IQueue } from "aws-cdk-lib/aws-sqs";

export interface TaskEndpointEnv {
  awsEndpointUrl?: string;
  s3PresignEndpoint?: string;
  imageRegistry?: string;
}

export interface ServiceResources {
  uploadsBucket: IBucket;
  outputsBucket: IBucket;
  jobsTable: ITable;
  jobQueue: IQueue;
}

export interface ServiceNetwork {
  vpc: IVpc;
  albSecurityGroup: ISecurityGroup;
  apiSecurityGroup: ISecurityGroup;
  workerSecurityGroup: ISecurityGroup;
}

export interface ServiceImages {
  apiRepository: IRepository;
  workerRepository: IRepository;
  imageTag: string;
}

export type ServiceStackProps = StackProps &
  ServiceResources &
  ServiceNetwork &
  ServiceImages & { taskEndpoints: TaskEndpointEnv };

export interface TaskSettings {
  cluster: ICluster;
  repository: IRepository;
  imageTag: string;
  imageRegistry?: string;
  environment: Record<string, string>;
}

export interface ApiServiceProps extends TaskSettings, ServiceResources {
  vpc: IVpc;
  albSecurityGroup: ISecurityGroup;
  securityGroup: ISecurityGroup;
  originSecret: ISecret;
}

export interface WorkerServiceProps extends TaskSettings, ServiceResources {
  securityGroup: ISecurityGroup;
}
