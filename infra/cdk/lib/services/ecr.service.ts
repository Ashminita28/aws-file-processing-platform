import {
  DescribeImagesCommand,
  DescribeRepositoriesCommand,
  ECRClient,
  GetAuthorizationTokenCommand,
} from "@aws-sdk/client-ecr";
import { IMAGE_NOT_FOUND_ERROR } from "../constants/image.constants.js";
import type { RegistryCredentials } from "../types/image.types.js";
import { toRegistryCredentials } from "../utils/ecr-token.utils.js";

const client = new ECRClient({});

export const getRegistryCredentials = async (): Promise<RegistryCredentials> => {
  const { authorizationData } = await client.send(new GetAuthorizationTokenCommand({}));
  const token = authorizationData?.[0]?.authorizationToken;
  if (!token) throw new Error("ECR returned no authorization token");
  return toRegistryCredentials(token);
};


export const getRepositoryUri = async (repositoryName: string): Promise<string> => {
  const { repositories } = await client.send(new DescribeRepositoriesCommand({ repositoryNames: [repositoryName] }));
  const uri = repositories?.[0]?.repositoryUri;
  if (!uri) throw new Error(`Repository ${repositoryName} not found. Deploy the ECR stack first.`);
  return uri;
};

export const hasImageTag = async (repositoryName: string, imageTag: string): Promise<boolean> => {
  try {
    const { imageDetails } = await client.send(
      new DescribeImagesCommand({ repositoryName, imageIds: [{ imageTag }] }),
    );
    return (imageDetails ?? []).length > 0;
  } catch (error) {
    if (error instanceof Error && error.name === IMAGE_NOT_FOUND_ERROR) return false;
    throw error;
  }
};
