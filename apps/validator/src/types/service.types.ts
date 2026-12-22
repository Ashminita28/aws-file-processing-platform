import type { SQSClient } from "@aws-sdk/client-sqs";
import type { JobMessage, JobRepository } from "@fpp/shared";
import type { Logger } from "@fpp/shared/server";
import type { UploadedObject } from "./object-created.types.js";
import type { ValidationOutcome } from "./validation.types.js";

export interface StorageService {
  readHeader(object: UploadedObject, length: number): Promise<Uint8Array>;
}

export interface QueueService {
  sendJob(message: JobMessage): Promise<void>;
}

export interface QueueServiceOptions {
  client: SQSClient;
  queueUrl: string;
}

export interface UploadValidator {
  validate(object: UploadedObject): Promise<ValidationOutcome>;
}

export interface UploadValidatorOptions {
  jobs: JobRepository;
  storage: StorageService;
  queue: QueueService;
  logger: Logger;
}

export interface ValidatorServices {
  logger: Logger;
  validator: UploadValidator;
}
