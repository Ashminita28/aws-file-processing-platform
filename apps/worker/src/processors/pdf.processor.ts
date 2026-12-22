import { PDFDocument } from "pdf-lib";
import { JSON_CONTENT_TYPE, METADATA_FILE_NAME } from "../constants/output.constants.js";
import type { FileProcessor } from "../types/processor.types.js";
import { toPdfMetadata } from "../utils/pdf-metadata.utils.js";

export const processPdf: FileProcessor = async (source) => {
  const document = await PDFDocument.load(source, { updateMetadata: false });
  const metadata = toPdfMetadata(document);

  return {
    fileName: METADATA_FILE_NAME,
    contentType: JSON_CONTENT_TYPE,
    body: new TextEncoder().encode(JSON.stringify(metadata, null, 2)),
  };
};
