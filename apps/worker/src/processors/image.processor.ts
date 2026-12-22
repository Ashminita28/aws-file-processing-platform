import sharp from "sharp";
import { SUPPORTED_CONTENT_TYPES } from "@fpp/shared";
import { THUMBNAIL_MAX_SIZE_PX, THUMBNAIL_OBJECT_NAME } from "../constants/output.constants.js";
import type { FileProcessor } from "../types/processor.types.js";

export const processImage: FileProcessor = async (source, job) => {
  const { extension } = SUPPORTED_CONTENT_TYPES[job.contentType];
  const body = await sharp(source)
    .rotate()
    .resize(THUMBNAIL_MAX_SIZE_PX, THUMBNAIL_MAX_SIZE_PX, { fit: "inside", withoutEnlargement: true })
    .toFormat(extension === "png" ? "png" : "jpeg")
    .toBuffer();

  return { fileName: `${THUMBNAIL_OBJECT_NAME}.${extension}`, contentType: job.contentType, body };
};
