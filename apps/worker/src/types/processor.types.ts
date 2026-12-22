import type { Job } from "@fpp/shared";

export interface ProcessedOutput {
  fileName: string;
  contentType: string;
  body: Uint8Array;
}

export type FileProcessor = (source: Uint8Array, job: Job) => Promise<ProcessedOutput>;

export interface PdfMetadata {
  pageCount: number;
  title?: string;
  author?: string;
  subject?: string;
  creator?: string;
  producer?: string;
  createdAt?: string;
  modifiedAt?: string;
}
