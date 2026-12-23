import type { SupportedContentType } from "@fpp/shared";

export const FILE_SIGNATURES: Readonly<Record<SupportedContentType, readonly number[]>> = {
  "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  "image/jpeg": [0xff, 0xd8, 0xff],
  "application/pdf": [0x25, 0x50, 0x44, 0x46, 0x2d],
};

export const SIGNATURE_BYTES = Math.max(...Object.values(FILE_SIGNATURES).map((signature) => signature.length));
