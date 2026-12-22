import type { S3Client } from "@aws-sdk/client-s3";
import type { SQSClient } from "@aws-sdk/client-sqs";
import type { JobRepository } from "@fpp/shared";
import type { Logger } from "@fpp/shared/server";
import type { ProcessedOutput } from "./processor.types.js";
import type { MessageOutcome, ReceivedMessage } from "./message.types.js";

export interface QueueService {
  receive(signal: AbortSignal): Promise<ReceivedMessage[]>;
  delete(message: ReceivedMessage): Promise<void>;
}

export interface QueueServiceOptions {
  client: SQSClient;
  queueUrl: string;
}

export interface StorageService {
  readUpload(key: string): Promise<Uint8Array>;
  writeOutput(key: string, output: ProcessedOutput): Promise<void>;
}

export interface StorageServiceOptions {
  client: S3Client;
  uploadsBucket: string;
  outputsBucket: string;
}

export interface MessageHandler {
  handle(message: ReceivedMessage): Promise<MessageOutcome>;
}

export interface MessageHandlerOptions {
  jobs: JobRepository;
  storage: StorageService;
  logger: Logger;
}

export interface Poller {
  run(): Promise<void>;
  stop(): void;
}

export interface PollerOptions {
  queue: QueueService;
  handler: MessageHandler;
  logger: Logger;
}

export interface WorkerServices {
  logger: Logger;
  poller: Poller;
}
