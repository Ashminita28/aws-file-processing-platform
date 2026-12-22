import { FILE_KIND, type FileKind } from "@fpp/shared";
import { UnsupportedFileKindError } from "../errors/processing.errors.js";
import { processImage } from "../processors/image.processor.js";
import { processPdf } from "../processors/pdf.processor.js";
import type { FileProcessor } from "../types/processor.types.js";

const PROCESSORS: Readonly<Record<FileKind, FileProcessor>> = {
  [FILE_KIND.image]: processImage,
  [FILE_KIND.pdf]: processPdf,
};

export const getProcessor = (kind: FileKind): FileProcessor => {
  const processor = PROCESSORS[kind];
  if (!processor) throw new UnsupportedFileKindError(kind);
  return processor;
};
