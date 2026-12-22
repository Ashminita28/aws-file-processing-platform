import type { SupportedContentType } from "@fpp/shared";
import { FILE_SIGNATURES } from "../constants/file-signature.constants.js";

export const matchesSignature = (header: Uint8Array, contentType: SupportedContentType): boolean =>
  FILE_SIGNATURES[contentType].every((byte, index) => header[index] === byte);
