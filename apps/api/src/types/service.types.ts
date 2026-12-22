import type { S3Client } from "@aws-sdk/client-s3";
import type { Job, JobPage, JobRepository } from "@fpp/shared";
import type { Logger } from "@fpp/shared/server";
import type { CreateUploadBody, CreateUploadResponse, DownloadResponse, ListJobsQuery, PresignedRequest } from "./file.types.js";

export interface StorageService {
  presignUpload(input: { key: string; contentType: string; size: number }): Promise<PresignedRequest>;
  presignDownload(input: { key: string; fileName: string }): Promise<PresignedRequest>;
}

export interface StorageServiceOptions {
  signer: S3Client;
  uploadsBucket: string;
  outputsBucket: string;
}

export interface FileService {
  createUpload(input: CreateUploadBody): Promise<CreateUploadResponse>;
  getJob(jobId: string): Promise<Job>;
  listJobs(query: ListJobsQuery): Promise<JobPage>;
  getDownload(jobId: string): Promise<DownloadResponse>;
}

export interface FileServiceOptions {
  jobs: JobRepository;
  storage: StorageService;
  logger: Logger;
}

export interface AppServices {
  logger: Logger;
  files: FileService;
}
