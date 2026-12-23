import type { JobRepository } from "@fpp/shared";
import type { JobQueuePublisher, Logger } from "@fpp/shared/server";
import type { UploadedObject } from "./object-created.types.js";
import type { ValidationOutcome } from "./validation.types.js";

export interface StorageService {
  readHeader(object: UploadedObject, length: number): Promise<Uint8Array>;
}

export interface UploadValidator {
  validate(object: UploadedObject): Promise<ValidationOutcome>;
}

export interface UploadValidatorOptions {
  jobs: JobRepository;
  storage: StorageService;
  queue: JobQueuePublisher;
  logger: Logger;
}

export interface ValidatorServices {
  logger: Logger;
  validator: UploadValidator;
}
