import type { PDFDocument } from "pdf-lib";
import type { PdfMetadata } from "../types/processor.types.js";

export const toPdfMetadata = (document: PDFDocument): PdfMetadata => ({
  pageCount: document.getPageCount(),
  title: document.getTitle(),
  author: document.getAuthor(),
  subject: document.getSubject(),
  creator: document.getCreator(),
  producer: document.getProducer(),
  createdAt: document.getCreationDate()?.toISOString(),
  modifiedAt: document.getModificationDate()?.toISOString(),
});
