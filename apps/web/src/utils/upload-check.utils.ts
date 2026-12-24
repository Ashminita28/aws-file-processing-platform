import { MAX_UPLOAD_BYTES, SUPPORTED_CONTENT_TYPE_LIST, type SupportedContentType } from "@fpp/shared";
import { ACCEPTED_FILE_LABEL, MAX_UPLOAD_LABEL } from "../constants/upload.constants.js";

const isSupportedType = (type: string): type is SupportedContentType =>
  (SUPPORTED_CONTENT_TYPE_LIST as readonly string[]).includes(type);

// Checked in the browser for a quick message; the API checks again
export const findUploadProblem = (file: Pick<File, "type" | "size">): string | undefined => {
  if (!isSupportedType(file.type)) return `Only ${ACCEPTED_FILE_LABEL} files are supported`;
  if (file.size === 0) return "The file is empty";
  if (file.size > MAX_UPLOAD_BYTES) return `The file is larger than ${MAX_UPLOAD_LABEL}`;
  return undefined;
};
