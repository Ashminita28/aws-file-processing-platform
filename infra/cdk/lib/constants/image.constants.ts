import type { ServiceImage } from "../types/image.types.js";
import { REPOSITORY_NAMES } from "./ecr.constants.js";
import { API_DOCKERFILE, WORKER_DOCKERFILE } from "./path.constants.js";

export const SERVICE_IMAGES: readonly ServiceImage[] = [
  { service: "api", dockerfile: API_DOCKERFILE, repositoryName: REPOSITORY_NAMES.api },
  { service: "worker", dockerfile: WORKER_DOCKERFILE, repositoryName: REPOSITORY_NAMES.worker },
];

export const ECR_USERNAME = "AWS";

export const IMAGE_NOT_FOUND_ERROR = "ImageNotFoundException";
